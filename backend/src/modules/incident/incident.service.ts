import { PrismaClient, IncidentStatus, IncidentType, UserRole } from '@prisma/client';
import { z } from 'zod';
import { NotFoundError, ValidationError, ForbiddenError } from '../../shared/errors';
import logger from '../../shared/logger';
import env from '../../config/env';
import axios from 'axios';

const prisma = new PrismaClient();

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
   * Créer un nouvel incident
   */
  async create(data: CreateIncidentInput, createdById: string) {
    const validated = createIncidentSchema.parse(data);

    const incident = await prisma.incident.create({
      data: {
        ...validated,
        createdById,
        statusHistory: {
          create: {
            status: IncidentStatus.NOUVEAU,
            changedBy: createdById,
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

    logger.info(`Nouvel incident créé: ${incident.id} par ${createdById}`);

    return incident;
  }

  /**
   * Rechercher et filtrer les incidents
   */
  async search(
    page = 1,
    limit = 20,
    filters: SearchFilters = {},
    userRole?: UserRole,
    userId?: string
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

    // Les citoyens ne voient que leurs propres incidents
    if (userRole === UserRole.CITIZEN && userId) {
      where.createdById = userId;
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
   */
  async findById(id: string, userRole?: UserRole, userId?: string) {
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

    // Vérifier les permissions : les citoyens ne peuvent voir que leurs propres incidents
    if (userRole === UserRole.CITIZEN && incident.createdById !== userId) {
      throw new ForbiddenError('Vous ne pouvez accéder qu\'à vos propres incidents');
    }

    return incident;
  }

  /**
   * Mettre à jour un incident
   */
  async update(id: string, data: UpdateIncidentInput, userId: string, userRole: UserRole) {
    const incident = await prisma.incident.findUnique({ where: { id } });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    // Vérifier les permissions
    if (userRole === UserRole.CITIZEN && incident.createdById !== userId) {
      throw new ForbiddenError('Vous ne pouvez modifier que vos propres incidents');
    }

    // Les citoyens ne peuvent modifier que les incidents non assignés et en statut NOUVEAU
    if (userRole === UserRole.CITIZEN && incident.status !== IncidentStatus.NOUVEAU) {
      throw new ForbiddenError('Vous ne pouvez modifier que les incidents non traités');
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

    logger.info(`Incident ${id} mis à jour par ${userId}`);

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
}

export default new IncidentService();

