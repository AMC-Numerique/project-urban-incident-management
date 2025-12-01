import { Router } from 'express';
import incidentController from './incident.controller';
import { authenticate, requireRole } from '../../shared/middleware/auth';
import { UserRole } from '@prisma/client';
import { audit } from '../../shared/middleware/audit';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Routes publiques (authentifiées)
router.post('/', incidentController.create);
router.get('/', incidentController.search);
router.get('/:id', incidentController.findById);
router.put('/:id', incidentController.update);

// Routes pour agents et admins
router.post(
  '/:id/assign',
  requireRole(UserRole.AGENT, UserRole.ADMIN),
  audit('INCIDENT_ASSIGNED', 'Incident'),
  incidentController.assign
);

router.post(
  '/:id/status',
  requireRole(UserRole.AGENT, UserRole.ADMIN),
  audit('INCIDENT_STATUS_CHANGED', 'Incident'),
  incidentController.changeStatus
);

// Route admin uniquement
router.delete(
  '/:id',
  requireRole(UserRole.ADMIN),
  audit('INCIDENT_DELETED', 'Incident'),
  incidentController.delete
);

export default router;

