import { Router } from 'express';
import statisticsController from './statistics.controller';
import { authenticate, requireRole } from '../../shared/middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

// Les statistiques sont accessibles aux agents et admins
router.get(
  '/global',
  authenticate,
  requireRole(UserRole.AGENT, UserRole.ADMIN),
  statisticsController.getGlobal
);

export default router;

