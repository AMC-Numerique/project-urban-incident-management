import { Router } from 'express';
import commentController from './comment.controller';
import { authenticate } from '../../shared/middleware/auth';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

router.post('/incidents/:incidentId/comments', commentController.create);
router.get('/incidents/:incidentId/comments', commentController.findByIncident);
router.delete('/comments/:id', commentController.delete);

export default router;

