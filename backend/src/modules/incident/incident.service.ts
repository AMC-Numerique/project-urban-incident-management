import { PrismaClient, IncidentStatus, IncidentType, UserRole } from '@prisma/client';
import { z } from 'zod';
import { NotFoundError, ValidationError, ForbiddenError } from '../../shared/errors';
import logger from '../../shared/logger';
import env from '../../config/env';
import axios from 'axios';
import prisma from '../../shared/prisma';

// Schémas de validation
export const createIncidentSchema = z.object({
  title: z.string().min(3, 'Le titre doit contenir au moins 3 caractères'),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères'),
  type: z.nativeEnum(IncidentType),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().optional(),
  images: z.array(z.string().url()).optional().default([]),
});

export const updateIncidentSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  type: z.nativeEnum(IncidentType).optional(),
  address: z.string().optional(),
  images: z.array(z.string().url()).optional(),
});

export const assignIncidentSchema = z.object({
  assignedToId: z.string().uuid('ID utilisateur invalide'),
});

export const changeStatusSchema = z.object({
  status: z.nativeEnum(IncidentStatus),
});

export type CreateIncidentInput = z.infer<typeof createIncidentSchema>;
export type UpdateIncidentInput = z.infer<typeof updateIncidentSchema>;
export type AssignIncidentInput = z.infer<typeof assignIncidentSchema>;
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;

interface SearchFilters {
  status?: IncidentStatus;
  type?: IncidentType;
  assignedToId?: string;
  createdById?: string;
  anonymousToken?: string;
  search?: string;
  minLat?: number;
  maxLat?: number;
  minLng?: number;
  maxLng?: number;
}

class IncidentService {
  /**
   * Notifier un webhook externe lors du passage en statut "EN_TRAITEMENT"
   */
  private async notifyWebhook(incidentId: string, incidentData: any) {
    if (!env.WEBHOOK_URL) {
      return;
    }

    try {
      await axios.post(env.WEBHOOK_URL, {
        event: 'INCIDENT_IN_TREATMENT',
        incidentId,
        data: incidentData,
        timestamp: new Date().toISOString(),
      });
      logger.info(`Webhook notifié pour l'incident ${incidentId}`);
    } catch (error) {
      logger.error(`Erreur lors de la notification du webhook:`, error);
      // Ne pas faire échouer la requête si le webhook échoue
    }
  }

  /**
   * Obtenir ou créer un utilisateur système pour les incidents anonymes
   * 
   * Ce système permet de créer des incidents sans authentification.
   * Un utilisateur système spécial est utilisé pour représenter les utilisateurs anonymes.
   * L'identification se fait via le champ anonymousToken de l'incident.
   * 
   * Note: L'utilisateur système utilise un email spécial qui ne peut pas être utilisé
   * par de vrais utilisateurs. Le mot de passe est factice et n'est jamais utilisé
   * pour l'authentification.
   */
  private async getOrCreateAnonymousUser() {
    const ANONYMOUS_USER_EMAIL = 'anonymous@system.local';
    
    let anonymousUser = await prisma.user.findUnique({
      where: { email: ANONYMOUS_USER_EMAIL },
    });

    if (!anonymousUser) {
      anonymousUser = await prisma.user.create({
        data: {
          email: ANONYMOUS_USER_EMAIL,
          password: 'ANONYMOUS_SYSTEM_USER_PASSWORD_NEVER_USED', // Mot de passe factice, jamais utilisé pour l'authentification
          firstName: 'Utilisateur',
          lastName: 'Anonyme',
          role: UserRole.CITIZEN,
        },
      });
      logger.info('Utilisateur système anonyme créé');
    }

    return anonymousUser;
  }

  /**
   * Créer un nouvel incident
   * 
   * Supporte deux modes :
   * 1. Utilisateur authentifié : createdById est l'ID de l'utilisateur connecté
   * 2. Utilisateur anonyme : createdById est l'ID de l'utilisateur système, anonymousToken identifie l'utilisateur
   * 
   * @param data - Données de l'incident
   * @param createdById - ID de l'utilisateur créateur (optionnel si anonymousToken fourni)
   * @param anonymousToken - Token anonyme UUID v4 (optionnel si createdById fourni)
   */
  async create(data: CreateIncidentInput, createdById?: string, anonymousToken?: string) {
    const validated = createIncidentSchema.parse(data);

    // Validation : soit createdById, soit anonymousToken doit être fourni
    if (!createdById && !anonymousToken) {
      throw new ValidationError('createdById ou anonymousToken requis');
    }

    if (createdById && anonymousToken) {
      throw new ValidationError('createdById et anonymousToken ne peuvent pas être fournis simultanément');
    }

    // Si token anonyme, utiliser l'utilisateur système
    let finalCreatedById = createdById;
    if (anonymousToken) {
      const anonymousUser = await this.getOrCreateAnonymousUser();
      finalCreatedById = anonymousUser.id;
    }

    if (!finalCreatedById) {
      throw new ValidationError('Impossible de déterminer le créateur de l\'incident');
    }

    const incident = await prisma.incident.create({
      data: {
        ...validated,
        createdById: finalCreatedById,
        anonymousToken: anonymousToken || null,
        statusHistory: {
          create: {
            status: IncidentStatus.NOUVEAU,
            changedBy: finalCreatedById,
          },
        },
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        statusHistory: {
          orderBy: { changedAt: 'desc' },
          take: 1,
        },
      },
    });

    const logMessage = anonymousToken
      ? `Nouvel incident créé: ${incident.id} par utilisateur anonyme (token: ${anonymousToken})`
      : `Nouvel incident créé: ${incident.id} par ${finalCreatedById}`;
    logger.info(logMessage);

    return incident;
  }

  /**
   * Rechercher et filtrer les incidents
   * 
   * Supporte la recherche par token anonyme pour les utilisateurs non authentifiés.
   * Les utilisateurs anonymes ne voient que leurs propres incidents (filtrés par anonymousToken).
   */
  async search(
    page = 1,
    limit = 20,
    filters: SearchFilters = {},
    userRole?: UserRole,
    userId?: string,
    anonymousToken?: string
  ) {
    const skip = (page - 1) * limit;

    // Construire les conditions de recherche
    const where: any = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.assignedToId) {
      where.assignedToId = filters.assignedToId;
    }

    if (filters.createdById) {
      where.createdById = filters.createdById;
    }

    // Filtre par token anonyme (priorité sur les autres filtres pour les utilisateurs anonymes)
    if (anonymousToken) {
      where.anonymousToken = anonymousToken;
    } else if (filters.anonymousToken) {
      where.anonymousToken = filters.anonymousToken;
    }

    // Les citoyens ne voient que leurs propres incidents
    if (userRole === UserRole.CITIZEN && userId && !anonymousToken) {
      where.createdById = userId;
      // Exclure les incidents anonymes pour les utilisateurs authentifiés
      where.anonymousToken = null;
    }

    // Recherche textuelle
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { address: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Filtre géographique (bounding box)
    if (filters.minLat !== undefined && filters.maxLat !== undefined) {
      where.latitude = {
        gte: filters.minLat,
        lte: filters.maxLat,
      };
    }

    if (filters.minLng !== undefined && filters.maxLng !== undefined) {
      where.longitude = {
        gte: filters.minLng,
        lte: filters.maxLng,
      };
    }

    const [incidents, total] = await Promise.all([
      prisma.incident.findMany({
        where,
        skip,
        take: limit,
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          _count: {
            select: {
              comments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.incident.count({ where }),
    ]);

    return {
      incidents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Récupérer un incident par ID
   * 
   * Vérifie les permissions selon le type d'authentification :
   * - Utilisateur authentifié : vérifie que c'est son incident (pour les citoyens)
   * - Utilisateur anonyme : vérifie que l'incident correspond à son anonymousToken
   */
  async findById(
    id: string,
    userRole?: UserRole,
    userId?: string,
    anonymousToken?: string
  ) {
    const incident = await prisma.incident.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        statusHistory: {
          orderBy: { changedAt: 'desc' },
        },
      },
    });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    // Vérifier les permissions pour les utilisateurs anonymes
    if (anonymousToken) {
      if (incident.anonymousToken !== anonymousToken) {
        throw new ForbiddenError('Vous ne pouvez accéder qu\'à vos propres incidents');
      }
      return incident;
    }

    // Vérifier les permissions pour les utilisateurs authentifiés
    if (userRole === UserRole.CITIZEN && incident.createdById !== userId) {
      throw new ForbiddenError('Vous ne pouvez accéder qu\'à vos propres incidents');
    }

    return incident;
  }

  /**
   * Mettre à jour un incident
   * 
   * Supporte la mise à jour par token anonyme pour les utilisateurs non authentifiés.
   * Les utilisateurs anonymes ne peuvent modifier que leurs propres incidents.
   */
  async update(
    id: string,
    data: UpdateIncidentInput,
    userId?: string,
    userRole?: UserRole,
    anonymousToken?: string
  ) {
    const incident = await prisma.incident.findUnique({ where: { id } });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    // Vérifier les permissions pour les utilisateurs anonymes
    if (anonymousToken) {
      if (incident.anonymousToken !== anonymousToken) {
        throw new ForbiddenError('Vous ne pouvez modifier que vos propres incidents');
      }
      // Les utilisateurs anonymes ne peuvent modifier que les incidents en statut NOUVEAU
      if (incident.status !== IncidentStatus.NOUVEAU) {
        throw new ForbiddenError('Vous ne pouvez modifier que les incidents non traités');
      }
    } else if (userId && userRole) {
      // Vérifier les permissions pour les utilisateurs authentifiés
      if (userRole === UserRole.CITIZEN && incident.createdById !== userId) {
        throw new ForbiddenError('Vous ne pouvez modifier que vos propres incidents');
      }

      // Les citoyens ne peuvent modifier que les incidents non assignés et en statut NOUVEAU
      if (userRole === UserRole.CITIZEN && incident.status !== IncidentStatus.NOUVEAU) {
        throw new ForbiddenError('Vous ne pouvez modifier que les incidents non traités');
      }
    } else {
      throw new ForbiddenError('Authentification requise pour modifier un incident');
    }

    const validated = updateIncidentSchema.parse(data);

    const updated = await prisma.incident.update({
      where: { id },
      data: validated,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    const logMessage = anonymousToken
      ? `Incident ${id} mis à jour par utilisateur anonyme (token: ${anonymousToken})`
      : `Incident ${id} mis à jour par ${userId}`;
    logger.info(logMessage);

    return updated;
  }

  /**
   * Assigner un incident à un agent
   */
  async assign(id: string, data: AssignIncidentInput, userId: string) {
    const incident = await prisma.incident.findUnique({ where: { id } });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    const validated = assignIncidentSchema.parse(data);

    // Vérifier que l'utilisateur assigné existe et est un agent ou admin
    const assignedUser = await prisma.user.findUnique({
      where: { id: validated.assignedToId },
    });

    if (!assignedUser) {
      throw new NotFoundError('Utilisateur');
    }

    const allowedRoles: UserRole[] = [UserRole.AGENT, UserRole.ADMIN];
    if (!allowedRoles.includes(assignedUser.role)) {
      throw new ValidationError('Seuls les agents et administrateurs peuvent être assignés');
    }

    const updated = await prisma.incident.update({
      where: { id },
      data: {
        assignedToId: validated.assignedToId,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    logger.info(`Incident ${id} assigné à ${validated.assignedToId} par ${userId}`);

    return updated;
  }

  /**
   * Changer le statut d'un incident
   */
  async changeStatus(
    id: string,
    data: ChangeStatusInput,
    userId: string,
    io?: any
  ) {
    const incident = await prisma.incident.findUnique({ where: { id } });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    const validated = changeStatusSchema.parse(data);

    // Mettre à jour le statut et créer une entrée dans l'historique
    const updated = await prisma.$transaction(async (tx) => {
      const incident = await tx.incident.update({
        where: { id },
        data: {
          status: validated.status,
          resolvedAt: validated.status === IncidentStatus.RESOLU ? new Date() : null,
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      await tx.statusHistory.create({
        data: {
          incidentId: id,
          status: validated.status,
          changedBy: userId,
        },
      });

      return incident;
    });

    logger.info(`Statut de l'incident ${id} changé à ${validated.status} par ${userId}`);

    // Notifier le webhook si passage en EN_TRAITEMENT
    if (validated.status === IncidentStatus.EN_TRAITEMENT) {
      await this.notifyWebhook(id, {
        title: updated.title,
        type: updated.type,
        assignedTo: updated.assignedTo,
      });
    }

    // Émettre un événement WebSocket pour mettre à jour le dashboard en temps réel
    if (io) {
      io.emit('incident:status-changed', {
        incidentId: id,
        status: validated.status,
        updatedAt: updated.updatedAt,
      });
    }

    return updated;
  }

  /**
   * Supprimer un incident
   * 
   * Seuls les administrateurs peuvent supprimer des incidents.
   * Les utilisateurs anonymes ne peuvent pas supprimer d'incidents.
   */
  async delete(id: string, userId: string, userRole: UserRole) {
    const incident = await prisma.incident.findUnique({ where: { id } });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    // Seuls les admins peuvent supprimer
    if (userRole !== UserRole.ADMIN) {
      throw new ForbiddenError('Seuls les administrateurs peuvent supprimer des incidents');
    }

    await prisma.incident.delete({ where: { id } });

    logger.info(`Incident ${id} supprimé par ${userId}`);

    return { message: 'Incident supprimé avec succès' };
  }

  /**
   * Lier les incidents anonymes à un compte utilisateur
   * 
   * Cette méthode permet de transférer tous les incidents associés à un token anonyme
   * vers un compte utilisateur authentifié. Utile lorsqu'un utilisateur anonyme
   * décide de créer un compte après avoir créé des incidents.
   * 
   * @param anonymousToken - Token anonyme à lier
   * @param userId - ID de l'utilisateur authentifié
   */
  async linkAnonymousIncidents(anonymousToken: string, userId: string) {
    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('Utilisateur');
    }

    // Compter les incidents à lier
    const count = await prisma.incident.count({
      where: { anonymousToken },
    });

    if (count === 0) {
      return {
        message: 'Aucun incident à lier',
        linkedCount: 0,
      };
    }

    // Mettre à jour tous les incidents avec ce token anonyme
    const result = await prisma.incident.updateMany({
      where: { anonymousToken },
      data: {
        createdById: userId,
        anonymousToken: null, // Retirer le token anonyme après liaison
      },
    });

    logger.info(`${result.count} incidents liés au compte ${userId} depuis le token ${anonymousToken}`);

    return {
      message: `${result.count} incident(s) lié(s) avec succès`,
      linkedCount: result.count,
    };
  }
}

export default new IncidentService();

