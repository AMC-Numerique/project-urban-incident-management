import { Response } from 'express';
import { asyncHandler } from '../../shared/middleware/asyncHandler';
import authService, { RegisterInput, LoginInput } from './auth.service';
import { AuthRequest } from '../../shared/middleware/auth';

class AuthController {
  /**
   * POST /auth/register
   * Inscription d'un nouvel utilisateur
   */
  register = asyncHandler(async (req, res: Response) => {
    const data = req.body as RegisterInput;
    const result = await authService.register(data);

    res.status(201).json({
      success: true,
      data: result,
    });
  });

  /**
   * POST /auth/login
   * Connexion d'un utilisateur
   */
  login = asyncHandler(async (req, res: Response) => {
    const data = req.body as LoginInput;
    const result = await authService.login(data);

    res.json({
      success: true,
      data: result,
    });
  });

  /**
   * POST /auth/refresh
   * Rafraîchir un access token
   */
  refresh = asyncHandler(async (req, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: { message: 'Refresh token requis' },
      });
      return;
    }

    const result = await authService.refreshToken(refreshToken);

    res.json({
      success: true,
      data: result,
    });
  });

  /**
   * GET /auth/me
   * Récupérer les informations de l'utilisateur connecté
   */
  me = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { userId } = req;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: { message: 'Non authentifié' },
      });
      return;
    }

    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        error: { message: 'Utilisateur introuvable' },
      });
      return;
    }

    res.json({
      success: true,
      data: user,
    });
  });
}

export default new AuthController();

