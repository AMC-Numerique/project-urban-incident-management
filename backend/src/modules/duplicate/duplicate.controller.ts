import { Response } from 'express';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import duplicateService from './duplicate.service';
import { AuthRequest } from '../../shared/middleware/auth';

/**
 * Contrôleur pour la gestion de la détection de doublons
 * 
 * Expose les endpoints REST pour :
 * - Détecter les doublons d'un incident
 * - Récupérer les doublons d'un incident
 * - Marquer des incidents comme fusionnés
 */
class DuplicateController {
  /**
   * POST /incidents/:id/detect-duplicates
   * Détecter les doublons d'un incident
   */
  detect = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id: incidentId } = req.params;

    const duplicates = await duplicateService.detectDuplicates(incidentId);

    res.json({
      success: true,
      data: {
        incidentId,
        duplicates,
        count: duplicates.length,
      },
    });
  });

  /**
   * GET /incidents/:id/duplicates
   * Récupérer les doublons d'un incident
   */
  getDuplicates = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id: incidentId } = req.params;

    const duplicates = await duplicateService.getDuplicates(incidentId);

    res.json({
      success: true,
      data: duplicates,
    });
  });

  /**
   * POST /incidents/:id/merge/:duplicateId
   * Marquer deux incidents comme fusionnés
   */
  markAsMerged = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id: incidentId, duplicateId } = req.params;

    await duplicateService.markAsMerged(incidentId, duplicateId);

    res.json({
      success: true,
      message: 'Incidents marqués comme fusionnés',
    });
  });
}

export default new DuplicateController();

