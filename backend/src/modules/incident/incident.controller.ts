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

class IncidentController {
  /**
   * POST /incidents
   * Créer un nouvel incident
   */
  create = asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = req.body as CreateIncidentInput;
    const incident = await incidentService.create(data, req.userId!);

    res.status(201).json({
      success: true,
      data: incident,
    });
  });

  /**
   * GET /incidents
   * Rechercher et filtrer les incidents
   */
  search = asyncHandler(async (req: AuthRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const filters = {
      status: req.query.status as IncidentStatus | undefined,
      type: req.query.type as IncidentType | undefined,
      assignedToId: req.query.assignedToId as string | undefined,
      createdById: req.query.createdById as string | undefined,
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
      req.userId
    );

    res.json({
      success: true,
      data: result,
    });
  });

  /**
   * GET /incidents/:id
   * Récupérer un incident par ID
   */
  findById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const incident = await incidentService.findById(id, req.userRole, req.userId);

    res.json({
      success: true,
      data: incident,
    });
  });

  /**
   * PUT /incidents/:id
   * Mettre à jour un incident
   */
  update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = req.body as UpdateIncidentInput;
    const incident = await incidentService.update(id, data, req.userId!, req.userRole!);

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
}

export default new IncidentController();

