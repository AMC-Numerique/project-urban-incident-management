import { Router } from 'express';
import duplicateController from './duplicate.controller';
import { optionalAuth } from '../../shared/middleware/anonymousAuth';

const router = Router();

/**
 * Routes pour la gestion de la détection de doublons
 * 
 * Toutes les routes utilisent optionalAuth pour supporter
 * les utilisateurs authentifiés et anonymes.
 */

// Détecter les doublons d'un incident
router.post('/incidents/:id/detect-duplicates', optionalAuth, duplicateController.detect);

// Récupérer les doublons d'un incident
router.get('/incidents/:id/duplicates', optionalAuth, duplicateController.getDuplicates);

// Marquer des incidents comme fusionnés
router.post('/incidents/:id/merge/:duplicateId', optionalAuth, duplicateController.markAsMerged);

export default router;

