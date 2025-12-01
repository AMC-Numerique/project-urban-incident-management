import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from './auth';
import logger from '../logger';

const prisma = new PrismaClient();

/**
 * Middleware d'audit pour enregistrer les actions sensibles
 */
export const audit = (action: string, entityType: string) => {
  return async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    // Intercepter la réponse pour capturer l'entityId si disponible
    const originalJson = res.json.bind(res);
    res.json = function (body: any) {
      // Enregistrer l'audit après la réponse
      if (req.userId && res.statusCode < 400) {
        const entityId = req.params.id || body?.id || body?.data?.id;

        prisma.auditLog
          .create({
            data: {
              action,
              entityType,
              entityId: entityId || 'unknown',
              userId: req.userId,
              ipAddress: req.ip || req.socket.remoteAddress || undefined,
              userAgent: req.get('user-agent') || undefined,
              details: {
                method: req.method,
                path: req.path,
                body: req.method !== 'GET' ? req.body : undefined,
              },
            },
          })
          .catch((err) => {
            logger.error('Erreur lors de l\'enregistrement de l\'audit:', err);
          });
      }

      return originalJson(body);
    };

    next();
  };
};

