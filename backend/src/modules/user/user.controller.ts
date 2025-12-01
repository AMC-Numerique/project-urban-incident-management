import { Response } from 'express';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import userService, { UpdateUserInput } from './user.service';
import { AuthRequest } from '../../shared/middleware/auth';

class UserController {
  /**
   * GET /users
   * Récupérer tous les utilisateurs
   */
  findAll = asyncHandler(async (req, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const role = req.query.role as string | undefined;

    const result = await userService.findAll(page, limit, role as any);

    res.json({
      success: true,
      data: result,
    });
  });

  /**
   * GET /users/:id
   * Récupérer un utilisateur par ID
   */
  findById = asyncHandler(async (req, res: Response) => {
    const { id } = req.params;
    const user = await userService.findById(id);

    res.json({
      success: true,
      data: user,
    });
  });

  /**
   * PUT /users/:id
   * Mettre à jour un utilisateur
   */
  update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = req.body as UpdateUserInput;

    const user = await userService.update(id, data);

    res.json({
      success: true,
      data: user,
    });
  });

  /**
   * DELETE /users/:id
   * Supprimer un utilisateur
   */
  delete = asyncHandler(async (req, res: Response) => {
    const { id } = req.params;
    const result = await userService.delete(id);

    res.json({
      success: true,
      data: result,
    });
  });
}

export default new UserController();

