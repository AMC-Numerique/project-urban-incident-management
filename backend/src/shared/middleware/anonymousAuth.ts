import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import env from '../../config/env';
import { UnauthorizedError } from '../errors';
import { UserRole } from '@prisma/client';
import { AuthRequest } from './auth';

/**
 * Middleware d'authentification optionnelle
 * 
 * Ce middleware permet deux modes d'authentification :
 * 1. Authentification JWT classique (utilisateur connecté)
 * 2. Token anonyme (utilisateur non connecté)
 * 
 * Le token anonyme est un UUID v4 généré côté client et stocké dans localStorage.
 * Il permet aux utilisateurs non authentifiés de :
 * - Créer des incidents
 * - Consulter leurs incidents
 * - Modifier leurs incidents
 * - Suivre l'évolution de leurs incidents
 * 
 * Le token anonyme est transmis via le header X-Anonymous-Token.
 * Si un token JWT est présent, il a la priorité sur le token anonyme.
 */
export const optionalAuth = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    // Priorité 1 : Authentification JWT classique
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);

      try {
        const decoded = jwt.verify(token, env.JWT_SECRET) as {
          userId: string;
          role: UserRole;
        };

        req.userId = decoded.userId;
        req.userRole = decoded.role;
        req.anonymousToken = undefined;

        return next();
      } catch (error) {
        // Si le token JWT est invalide, on continue avec le token anonyme
        // Ne pas lever d'erreur ici, on essaie le token anonyme
      }
    }

    // Priorité 2 : Token anonyme
    const anonymousToken = req.headers['x-anonymous-token'] as string;

    if (anonymousToken) {
      // Valider le format UUID v4
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      if (!uuidRegex.test(anonymousToken)) {
        return next(new UnauthorizedError('Format de token anonyme invalide'));
      }

      req.anonymousToken = anonymousToken;
      req.userId = undefined;
      req.userRole = undefined;

      return next();
    }

    // Aucune authentification fournie
    // On permet quand même la requête, mais sans userId ni anonymousToken
    req.userId = undefined;
    req.userRole = undefined;
    req.anonymousToken = undefined;

    next();
  } catch (error) {
    next(error);
  }
};

