import { PrismaClient, ValidationType, IncidentStatus } from '@prisma/client';
import { z } from 'zod';
import { NotFoundError, ValidationError, ForbiddenError } from '../../shared/errors';
import logger from '../../shared/logger';
import prismaClient from '../../shared/prisma';

// Alias pour éviter les problèmes d'import
const prisma = prismaClient;

/**
 * Schémas de validation Zod pour les validations communautaires
 */
export const createValidationSchema = z.object({
  type: z.nativeEnum(ValidationType),
  comment: z.string().max(500, 'Le commentaire ne peut pas dépasser 500 caractères').optional(),
});

export const updateValidationSchema = z.object({
  type: z.nativeEnum(ValidationType),
  comment: z.string().max(500).optional(),
});

export type CreateValidationInput = z.infer<typeof createValidationSchema>;
export type UpdateValidationInput = z.infer<typeof updateValidationSchema>;

/**
 * Service de gestion des validations communautaires
 * 
 * Ce service gère la logique métier complète du système de validation communautaire :
 * - Création et modification de validations (confirmations/infirmations)
 * - Calcul automatique de la priorité des incidents
 * - Application des règles métier (seuils, changements de statut)
 * - Gestion des utilisateurs authentifiés et anonymes
 */
class ValidationService {
  /**
   * Seuils de configuration par défaut
   * Ces valeurs peuvent être surchargées via la table configuration
   */
  private readonly DEFAULT_THRESHOLDS = {
    AUTO_VERIFY_THRESHOLD: 5,    // Seuil pour passage automatique en "A vérifier"
    REVALIDATE_THRESHOLD: -3,    // Seuil pour passage en "À revalider"
  };

  /**
   * Récupérer un seuil de configuration depuis la base de données
   * Retourne la valeur par défaut si non configuré
   */
  private async getThreshold(key: string, defaultValue: number): Promise<number> {
    const config = await prisma.configuration.findUnique({
      where: { key },
    });

    if (config) {
      const value = parseInt(config.value, 10);
      return isNaN(value) ? defaultValue : value;
    }

    return defaultValue;
  }

  /**
   * Calculer la priorité d'un incident en fonction de ses validations
   * 
   * Règle métier :
   * - Chaque confirmation augmente la priorité de +1
   * - Chaque infirmation diminue la priorité de -1
   * - La priorité minimale est 0
   */
  private async calculateIncidentPriority(incidentId: string): Promise<number> {
    const validations = await prisma.incidentValidation.findMany({
      where: { incidentId },
    });

    let priority = 0;

    for (const validation of validations) {
      if (validation.type === ValidationType.CONFIRMED) {
        priority += 1;
      } else if (validation.type === ValidationType.DENIED) {
        priority -= 1;
      }
    }

    // Priorité minimale : 0
    return Math.max(0, priority);
  }

  /**
   * Appliquer les règles métier basées sur la priorité
   * 
   * Règles :
   * 1. Si priorité >= AUTO_VERIFY_THRESHOLD : passer en statut "A vérifier par un agent"
   * 2. Si priorité <= REVALIDATE_THRESHOLD : passer en statut "À revalider"
   * 
   * @param incidentId - ID de l'incident
   * @param priority - Nouvelle priorité calculée
   * @param io - Instance Socket.IO pour les mises à jour en temps réel (optionnel)
   */
  private async applyPriorityRules(incidentId: string, priority: number, io?: any) {
    const autoVerifyThreshold = await this.getThreshold(
      'AUTO_VERIFY_THRESHOLD',
      this.DEFAULT_THRESHOLDS.AUTO_VERIFY_THRESHOLD
    );
    const revalidateThreshold = await this.getThreshold(
      'REVALIDATE_THRESHOLD',
      this.DEFAULT_THRESHOLDS.REVALIDATE_THRESHOLD
    );

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: { createdBy: true },
    });

    if (!incident) {
      return;
    }

    let newStatus: IncidentStatus | null = null;

    if (priority >= autoVerifyThreshold && incident.status === IncidentStatus.NOUVEAU) {
      // Passage automatique en "A vérifier" si seuil atteint
      // Note: Le statut "A_VERIFIER" doit être ajouté à l'enum si nécessaire
      // Pour l'instant, on utilise EN_TRAITEMENT comme équivalent
      newStatus = IncidentStatus.EN_TRAITEMENT;
      logger.info(`Incident ${incidentId} passe automatiquement en vérification (priorité: ${priority})`);
    } else if (priority <= revalidateThreshold && incident.status !== IncidentStatus.FERME) {
      // Passage en "À revalider" si seuil négatif atteint
      // Note: On pourrait créer un statut spécifique "A_REVALIDER"
      // Pour l'instant, on garde le statut actuel mais on log l'événement
      logger.warn(`Incident ${incidentId} nécessite une revalidation (priorité: ${priority})`);
      // TODO: Envoyer une notification à l'auteur de l'incident
    }

    if (newStatus) {
      await prisma.incident.update({
        where: { id: incidentId },
        data: { status: newStatus },
      });

      // Émettre un événement WebSocket pour mise à jour en temps réel
      if (io) {
        io.emit('incident:priority-changed', {
          incidentId,
          priority,
          status: newStatus,
        });
      }
    }
  }

  /**
   * Créer ou mettre à jour une validation d'incident
   * 
   * Règles métier :
   * 1. Un utilisateur ne peut valider un incident qu'une seule fois
   * 2. Un utilisateur peut modifier son vote (ex: passer de "infirmé" à "confirmé")
   * 3. Les validations impactent la priorité de l'incident
   * 
   * @param incidentId - ID de l'incident à valider
   * @param data - Données de validation (type, commentaire)
   * @param userId - ID de l'utilisateur authentifié (optionnel)
   * @param anonymousToken - Token anonyme (optionnel si userId fourni)
   * @param io - Instance Socket.IO pour les mises à jour en temps réel (optionnel)
   */
  async createOrUpdate(
    incidentId: string,
    data: CreateValidationInput,
    userId?: string,
    anonymousToken?: string,
    io?: any
  ) {
    // Validation des données
    const validated = createValidationSchema.parse(data);

    // Vérifier que l'incident existe
    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
    });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    // Validation : soit userId, soit anonymousToken doit être fourni
    if (!userId && !anonymousToken) {
      throw new ValidationError('userId ou anonymousToken requis');
    }

    if (userId && anonymousToken) {
      throw new ValidationError('userId et anonymousToken ne peuvent pas être fournis simultanément');
    }

    // Vérifier si une validation existe déjà pour cet utilisateur/token
    const orConditions = [];
    if (userId) {
      orConditions.push({ userId });
    }
    if (anonymousToken) {
      orConditions.push({ anonymousToken });
    }

    const existingValidation = await prisma.incidentValidation.findFirst({
      where: {
        incidentId,
        OR: orConditions.length > 0 ? orConditions : undefined,
      },
    });

    let validation;

    if (existingValidation) {
      // Mise à jour de la validation existante
      validation = await prisma.incidentValidation.update({
        where: { id: existingValidation.id },
        data: {
          type: validated.type,
          comment: validated.comment || null,
        },
      });

      logger.info(`Validation ${validation.id} mise à jour pour l'incident ${incidentId}`);
    } else {
      // Création d'une nouvelle validation
      validation = await prisma.incidentValidation.create({
        data: {
          incidentId,
          type: validated.type,
          comment: validated.comment || null,
          userId: userId || null,
          anonymousToken: anonymousToken || null,
        },
      });

      logger.info(`Nouvelle validation créée: ${validation.id} pour l'incident ${incidentId}`);
    }

    // Recalculer la priorité de l'incident
    const newPriority = await this.calculateIncidentPriority(incidentId);

    // Mettre à jour la priorité de l'incident
    await prisma.incident.update({
      where: { id: incidentId },
      data: { priority: newPriority },
    });

    // Appliquer les règles métier basées sur la priorité
    await this.applyPriorityRules(incidentId, newPriority, io);

    // Émettre un événement WebSocket pour mise à jour en temps réel
    if (io) {
      io.to(`incident:${incidentId}`).emit('incident:validation-added', {
        incidentId,
        validation: validationWithRelations,
        priority: newPriority,
      });
    }

    // Récupérer la validation complète avec les relations
    const validationWithRelations = await prisma.incidentValidation.findUnique({
      where: { id: validation.id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        incident: {
          select: {
            id: true,
            title: true,
            priority: true,
            status: true,
          },
        },
      },
    });

    // Émettre l'événement WebSocket après avoir récupéré les relations complètes
    if (io && validationWithRelations) {
      io.to(`incident:${incidentId}`).emit('incident:validation-added', {
        incidentId,
        validation: validationWithRelations,
        priority: newPriority,
      });
    }

    return validationWithRelations;
  }

  /**
   * Récupérer toutes les validations d'un incident
   */
  async getByIncidentId(incidentId: string) {
    const validations = await prisma.incidentValidation.findMany({
      where: { incidentId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculer les statistiques
    const stats = {
      confirmed: validations.filter(v => v.type === ValidationType.CONFIRMED).length,
      denied: validations.filter(v => v.type === ValidationType.DENIED).length,
      total: validations.length,
    };

    return {
      validations,
      statistics: stats,
    };
  }

  /**
   * Récupérer la validation d'un utilisateur pour un incident
   */
  async getUserValidation(
    incidentId: string,
    userId?: string,
    anonymousToken?: string
  ) {
    if (!userId && !anonymousToken) {
      return null;
    }

    // Vérifier que prisma est bien défini
    if (!prisma) {
      logger.error('Prisma client is undefined in getUserValidation');
      throw new Error('Prisma client non initialisé');
    }

    // Construire les conditions OR en filtrant les valeurs vides
    const orConditions = [];
    if (userId) {
      orConditions.push({ userId });
    }
    if (anonymousToken) {
      orConditions.push({ anonymousToken });
    }

    // Si aucune condition, retourner null
    if (orConditions.length === 0) {
      return null;
    }

    const validation = await prisma.incidentValidation.findFirst({
      where: {
        incidentId,
        OR: orConditions,
      },
    });

    return validation;
  }

  /**
   * Supprimer une validation
   */
  async delete(validationId: string, userId?: string, anonymousToken?: string) {
    const validation = await prisma.incidentValidation.findUnique({
      where: { id: validationId },
    });

    if (!validation) {
      throw new NotFoundError('Validation');
    }

    // Vérifier les permissions
    if (userId && validation.userId !== userId) {
      throw new ForbiddenError('Vous ne pouvez supprimer que vos propres validations');
    }

    if (anonymousToken && validation.anonymousToken !== anonymousToken) {
      throw new ForbiddenError('Vous ne pouvez supprimer que vos propres validations');
    }

    await prisma.incidentValidation.delete({
      where: { id: validationId },
    });

    // Recalculer la priorité de l'incident
    const newPriority = await this.calculateIncidentPriority(validation.incidentId);

    await prisma.incident.update({
      where: { id: validation.incidentId },
      data: { priority: newPriority },
    });

    logger.info(`Validation ${validationId} supprimée, priorité recalculée: ${newPriority}`);

    return { message: 'Validation supprimée avec succès' };
  }
}

export default new ValidationService();

