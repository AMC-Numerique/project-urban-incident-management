import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, UserRole } from '@prisma/client';
import { z } from 'zod';
import env from '../../config/env';
import { UnauthorizedError, ConflictError } from '../../shared/errors';
import logger from '../../shared/logger';
import prisma from '../../shared/prisma';

// Schémas de validation
export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  role: z.nativeEnum(UserRole).default(UserRole.CITIZEN),
});

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Le mot de passe est requis'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

interface TokenPayload {
  userId: string;
  role: UserRole;
}

class AuthService {
  /**
   * Génère un token JWT
   */
  private generateToken(payload: TokenPayload, secret: string, expiresIn: string): string {
    return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
  }

  /**
   * Génère une paire de tokens (access + refresh)
   */
  private generateTokenPair(payload: TokenPayload) {
    const accessToken = this.generateToken(
      payload,
      env.JWT_SECRET,
      env.JWT_EXPIRES_IN
    );
    const refreshToken = this.generateToken(
      payload,
      env.JWT_REFRESH_SECRET,
      env.JWT_REFRESH_EXPIRES_IN
    );

    return { accessToken, refreshToken };
  }

  /**
   * Inscription d'un nouvel utilisateur
   */
  async register(data: RegisterInput) {
    // Validation
    const validated = registerSchema.parse(data);

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (existingUser) {
      throw new ConflictError('Cet email est déjà utilisé');
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(validated.password, 12);

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        email: validated.email,
        password: hashedPassword,
        firstName: validated.firstName,
        lastName: validated.lastName,
        role: validated.role,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });

    logger.info(`Nouvel utilisateur créé: ${user.email}`);

    // Générer les tokens
    const tokens = this.generateTokenPair({
      userId: user.id,
      role: user.role,
    });

    return {
      user,
      ...tokens,
    };
  }

  /**
   * Connexion d'un utilisateur
   */
  async login(data: LoginInput) {
    // Validation
    const validated = loginSchema.parse(data);

    // Trouver l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (!user) {
      throw new UnauthorizedError('Email ou mot de passe incorrect');
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(validated.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Email ou mot de passe incorrect');
    }

    logger.info(`Connexion réussie: ${user.email}`);

    // Générer les tokens
    const tokens = this.generateTokenPair({
      userId: user.id,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      ...tokens,
    };
  }

  /**
   * Rafraîchir un access token avec un refresh token
   */
  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as TokenPayload;

      // Vérifier que l'utilisateur existe toujours
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, role: true },
      });

      if (!user) {
        throw new UnauthorizedError('Utilisateur introuvable');
      }

      // Générer un nouveau access token
      const accessToken = this.generateToken(
        { userId: user.id, role: user.role },
        env.JWT_SECRET,
        env.JWT_EXPIRES_IN
      );

      return { accessToken };
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedError('Refresh token invalide');
      }
      throw error;
    }
  }
}

export default new AuthService();

