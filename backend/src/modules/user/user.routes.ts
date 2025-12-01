import { Router } from 'express';
import userController from './user.controller';
import { authenticate, requireRole } from '../../shared/middleware/auth';
import { UserRole } from '@prisma/client';
import { audit } from '../../shared/middleware/audit';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Seuls les admins peuvent gérer les utilisateurs
router.get('/', requireRole(UserRole.ADMIN), userController.findAll);
router.get('/:id', requireRole(UserRole.ADMIN), userController.findById);
router.put(
  '/:id',
  requireRole(UserRole.ADMIN),
  audit('USER_UPDATED', 'User'),
  userController.update
);
router.delete(
  '/:id',
  requireRole(UserRole.ADMIN),
  audit('USER_DELETED', 'User'),
  userController.delete
);

export default router;

