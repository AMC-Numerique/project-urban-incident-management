import { Response } from 'express';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import incidentService, {
  CreateIncidentInput,
  UpdateIncidentInput,
  AssignIncidentInput,
  ChangeStatusInput,
} from './incident.service';
import { AuthRequest } from '../../shared/middleware/auth';
import { IncidentStatus, IncidentType } from '@prisma/client';
import { UnauthorizedError, ValidationError } from '../../shared/errors';

class IncidentController {
  /**
   * POST /incidents
   * Créer un nouvel incident
   * 
   * Supporte deux modes :
   * 1. Utilisateur authentifié : utilise req.userId
   * 2. Utilisateur anonyme : utilise req.anonymousToken
   */
  create = asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = req.body as CreateIncidentInput;
    const incident = await incidentService.create(
      data,
      req.userId,
      req.anonymousToken
    );

    res.status(201).json({
      success: true,
      data: incident,
    });
  });

  /**
   * GET /incidents
   * Rechercher et filtrer les incidents
   * 
   * Supporte la recherche par token anonyme pour les utilisateurs non authentifiés.
   */
  search = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const filters = {
      status: req.query.status as IncidentStatus | undefined,
      type: req.query.type as IncidentType | undefined,
      assignedToId: req.query.assignedToId as string | undefined,
      createdById: req.query.createdById as string | undefined,
      anonymousToken: req.query.anonymousToken as string | undefined,
      search: req.query.search as string | undefined,
      minLat: req.query.minLat ? parseFloat(req.query.minLat as string) : undefined,
      maxLat: req.query.maxLat ? parseFloat(req.query.maxLat as string) : undefined,
      minLng: req.query.minLng ? parseFloat(req.query.minLng as string) : undefined,
      maxLng: req.query.maxLng ? parseFloat(req.query.maxLng as string) : undefined,
    };

    const result = await incidentService.search(
      page,
      limit,
      filters,
      req.userRole,
      req.userId,
      req.anonymousToken
    );

    res.json({
      success: true,
      data: result,
    });
  });

  /**
   * GET /incidents/:id
   * Récupérer un incident par ID
   * 
   * Supporte la récupération par token anonyme pour les utilisateurs non authentifiés.
   */
  findById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const incident = await incidentService.findById(
      id,
      req.userRole,
      req.userId,
      req.anonymousToken
    );

    res.json({
      success: true,
      data: incident,
    });
  });

  /**
   * PUT /incidents/:id
   * Mettre à jour un incident
   * 
   * Supporte la mise à jour par token anonyme pour les utilisateurs non authentifiés.
   */
  update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = req.body as UpdateIncidentInput;
    const incident = await incidentService.update(
      id,
      data,
      req.userId,
      req.userRole,
      req.anonymousToken
    );

    res.json({
      success: true,
      data: incident,
    });
  });

  /**
   * POST /incidents/:id/assign
   * Assigner un incident à un agent
   */
  assign = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = req.body as AssignIncidentInput;
    const incident = await incidentService.assign(id, data, req.userId!);

    res.json({
      success: true,
      data: incident,
    });
  });

  /**
   * POST /incidents/:id/status
   * Changer le statut d'un incident
   */
  changeStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = req.body as ChangeStatusInput;
    const io = (req as any).io; // Socket.IO instance
    const incident = await incidentService.changeStatus(id, data, req.userId!, io);

    res.json({
      success: true,
      data: incident,
    });
  });

  /**
   * DELETE /incidents/:id
   * Supprimer un incident
   */
  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const result = await incidentService.delete(id, req.userId!, req.userRole!);

    res.json({
      success: true,
      data: result,
    });
  });

  /**
   * POST /incidents/link-anonymous
   * Lier les incidents anonymes à un compte utilisateur
   * 
   * Permet de transférer tous les incidents créés avec un token anonyme
   * vers le compte utilisateur authentifié. Nécessite une authentification JWT.
   */
  linkAnonymous = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.userId) {
      throw new UnauthorizedError('Authentification requise');
    }

    const { anonymousToken } = req.body;

    if (!anonymousToken || typeof anonymousToken !== 'string') {
      throw new ValidationError('Token anonyme requis');
    }

    const result = await incidentService.linkAnonymousIncidents(
      anonymousToken,
      req.userId
    );

    res.json({
      success: true,
      data: result,
    });
  });
}

export default new IncidentController();

