import { Router } from 'express';
import validationController from './validation.controller';
import { optionalAuth } from '../../shared/middleware/anonymousAuth';

const router = Router();

/**
 * Routes pour la gestion des validations communautaires
 * 
 * Toutes les routes utilisent optionalAuth pour supporter
 * les utilisateurs authentifiés et anonymes.
 */

// Créer ou mettre à jour une validation
router.post('/incidents/:id/validate', optionalAuth, validationController.createOrUpdate);

// Récupérer toutes les validations d'un incident
router.get('/incidents/:id/validations', optionalAuth, validationController.getByIncident);

// Récupérer la validation de l'utilisateur actuel
router.get('/incidents/:id/validations/me', optionalAuth, validationController.getMyValidation);

// Supprimer une validation
router.delete('/validations/:id', optionalAuth, validationController.delete);

export default router;

