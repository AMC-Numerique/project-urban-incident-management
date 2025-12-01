import { Router } from 'express';
import authController from './auth.controller';
import { authenticate } from '../../shared/middleware/auth';
import { authLimiter } from '../../shared/middleware/rateLimiter';

const router = Router();

// Routes publiques
router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/refresh', authController.refresh);

// Routes protégées
router.get('/me', authenticate, authController.me);

export default router;

