import { Router } from 'express';
import incidentController from './incident.controller';
import { authenticate, requireRole } from '../../shared/middleware/auth';
import { optionalAuth } from '../../shared/middleware/anonymousAuth';
import { UserRole } from '@prisma/client';
import { audit } from '../../shared/middleware/audit';

const router = Router();

// Routes avec authentification optionnelle (JWT ou token anonyme)
// Permet aux utilisateurs non authentifiés de créer et consulter leurs incidents
router.post('/', optionalAuth, incidentController.create);
router.get('/', optionalAuth, incidentController.search);
router.get('/:id', optionalAuth, incidentController.findById);
router.put('/:id', optionalAuth, incidentController.update);

// Route pour lier les incidents anonymes à un compte (nécessite authentification JWT)
router.post('/link-anonymous', authenticate, incidentController.linkAnonymous);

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

