import { Response } from 'express';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import commentService, { CreateCommentInput } from './comment.service';
import { AuthRequest } from '../../shared/middleware/auth';

class CommentController {
  /**
   * POST /incidents/:incidentId/comments
   * Créer un commentaire
   */
  create = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { incidentId } = req.params;
    const data = req.body as CreateCommentInput;
    const comment = await commentService.create(
      incidentId,
      data,
      req.userId!,
      req.userRole!
    );

    res.status(201).json({
      success: true,
      data: comment,
    });
  });

  /**
   * GET /incidents/:incidentId/comments
   * Récupérer tous les commentaires d'un incident
   */
  findByIncident = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { incidentId } = req.params;
    const comments = await commentService.findByIncident(incidentId, req.userRole);

    res.json({
      success: true,
      data: comments,
    });
  });

  /**
   * DELETE /comments/:id
   * Supprimer un commentaire
   */
  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const result = await commentService.delete(id, req.userId!, req.userRole!);

    res.json({
      success: true,
      data: result,
    });
  });
}

export default new CommentController();

