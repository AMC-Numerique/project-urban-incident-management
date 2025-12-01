import { Response } from 'express';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import validationService, {
  CreateValidationInput,
} from './validation.service';
import { AuthRequest } from '../../shared/middleware/auth';

/**
 * Contrôleur pour la gestion des validations communautaires
 * 
 * Expose les endpoints REST pour :
 * - Créer ou mettre à jour une validation
 * - Récupérer les validations d'un incident
 * - Récupérer la validation d'un utilisateur
 * - Supprimer une validation
 */
class ValidationController {
  /**
   * POST /incidents/:id/validate
   * Créer ou mettre à jour une validation d'incident
   * 
   * Supporte les utilisateurs authentifiés et anonymes.
   */
  createOrUpdate = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id: incidentId } = req.params;
    const data = req.body as CreateValidationInput;
    const io = (req as any).io; // Socket.IO instance

    const validation = await validationService.createOrUpdate(
      incidentId,
      data,
      req.userId,
      req.anonymousToken
    );

    // Émettre un événement WebSocket pour mise à jour en temps réel
    if (io) {
      io.emit('incident:validation-added', {
        incidentId,
        validation,
      });
    }

    res.status(201).json({
      success: true,
      data: validation,
    });
  });

  /**
   * GET /incidents/:id/validations
   * Récupérer toutes les validations d'un incident avec statistiques
   */
  getByIncident = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id: incidentId } = req.params;

    const result = await validationService.getByIncidentId(incidentId);

    res.json({
      success: true,
      data: result,
    });
  });

  /**
   * GET /incidents/:id/validations/me
   * Récupérer la validation de l'utilisateur actuel pour un incident
   */
  getMyValidation = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id: incidentId } = req.params;

    const validation = await validationService.getUserValidation(
      incidentId,
      req.userId,
      req.anonymousToken
    );

    res.json({
      success: true,
      data: validation,
    });
  });

  /**
   * DELETE /validations/:id
   * Supprimer une validation
   */
  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id: validationId } = req.params;
    const io = (req as any).io;

    const result = await validationService.delete(
      validationId,
      req.userId,
      req.anonymousToken
    );

    // Émettre un événement WebSocket
    if (io) {
      io.emit('incident:validation-removed', {
        validationId,
      });
    }

    res.json({
      success: true,
      data: result,
    });
  });
}

export default new ValidationController();

