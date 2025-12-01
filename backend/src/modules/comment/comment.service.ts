import { PrismaClient, UserRole } from '@prisma/client';
import { z } from 'zod';
import { NotFoundError, ForbiddenError } from '../../shared/errors';
import prisma from '../../shared/prisma';

export const createCommentSchema = z.object({
  content: z.string().min(1, 'Le contenu est requis'),
  isInternal: z.boolean().default(false),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

class CommentService {
  /**
   * Créer un commentaire sur un incident
   */
  async create(
    incidentId: string,
    data: CreateCommentInput,
    authorId: string,
    userRole: UserRole
  ) {
    // Vérifier que l'incident existe
    const incident = await prisma.incident.findUnique({ where: { id: incidentId } });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    // Seuls les agents et admins peuvent créer des commentaires internes
    const allowedRoles: UserRole[] = [UserRole.AGENT, UserRole.ADMIN];
    if (data.isInternal && !allowedRoles.includes(userRole)) {
      throw new ForbiddenError('Seuls les agents et administrateurs peuvent créer des commentaires internes');
    }

    const validated = createCommentSchema.parse(data);

    const comment = await prisma.comment.create({
      data: {
        ...validated,
        incidentId,
        authorId,
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return comment;
  }

  /**
   * Récupérer tous les commentaires d'un incident
   */
  async findByIncident(incidentId: string, userRole?: UserRole) {
    // Vérifier que l'incident existe
    const incident = await prisma.incident.findUnique({ where: { id: incidentId } });

    if (!incident) {
      throw new NotFoundError('Incident');
    }

    // Les citoyens ne voient que les commentaires publics
    const where: any = { incidentId };
    if (userRole === UserRole.CITIZEN) {
      where.isInternal = false;
    }

    const comments = await prisma.comment.findMany({
      where,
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
    });

    return comments;
  }

  /**
   * Supprimer un commentaire
   */
  async delete(commentId: string, userId: string, userRole: UserRole) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundError('Commentaire');
    }

    // Seul l'auteur ou un admin peut supprimer
    if (comment.authorId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenError('Vous ne pouvez supprimer que vos propres commentaires');
    }

    await prisma.comment.delete({ where: { id: commentId } });

    return { message: 'Commentaire supprimé avec succès' };
  }
}

export default new CommentService();

