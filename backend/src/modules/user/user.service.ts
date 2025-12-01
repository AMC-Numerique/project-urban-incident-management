import { PrismaClient, UserRole } from '@prisma/client';
import { z } from 'zod';
import { NotFoundError, ValidationError } from '../../shared/errors';

const prisma = new PrismaClient();

export const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  role: z.nativeEnum(UserRole).optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

class UserService {
  /**
   * Récupérer tous les utilisateurs (avec pagination)
   */
  async findAll(page = 1, limit = 10, role?: UserRole) {
    const skip = (page - 1) * limit;

    const where = role ? { role } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Récupérer un utilisateur par ID
   */
  async findById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('Utilisateur');
    }

    return user;
  }

  /**
   * Mettre à jour un utilisateur
   */
  async update(id: string, data: UpdateUserInput) {
    const validated = updateUserSchema.parse(data);

    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundError('Utilisateur');
    }

    const updated = await prisma.user.update({
      where: { id },
      data: validated,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        updatedAt: true,
      },
    });

    return updated;
  }

  /**
   * Supprimer un utilisateur
   */
  async delete(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundError('Utilisateur');
    }

    await prisma.user.delete({ where: { id } });

    return { message: 'Utilisateur supprimé avec succès' };
  }
}

export default new UserService();

