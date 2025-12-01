import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import env from './config/env';
import logger from './shared/logger';
import { errorHandler } from './shared/middleware/errorHandler';
import { apiLimiter } from './shared/middleware/rateLimiter';

// Routes
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/user/user.routes';
import incidentRoutes from './modules/incident/incident.routes';
import commentRoutes from './modules/comment/comment.routes';
import statisticsRoutes from './modules/statistics/statistics.routes';
import validationRoutes from './modules/validation/validation.routes';
import duplicateRoutes from './modules/duplicate/duplicate.routes';

const app = express();
const httpServer = createServer(app);

// Configuration Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: env.FRONTEND_URL,
    methods: ['GET', 'POST'],
  },
});

// Middleware global
app.use(cors({ origin: env.FRONTEND_URL }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api', apiLimiter);

// Injecter Socket.IO dans les requêtes pour les contrôleurs
// Doit être placé AVANT les routes pour que les contrôleurs y aient accès
app.use((req, _res, next) => {
  (req as any).io = io;
  next();
});

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api', commentRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api', validationRoutes);
app.use('/api', duplicateRoutes);

// Gestion des erreurs
app.use(errorHandler);

// Configuration Socket.IO pour les événements en temps réel
io.on('connection', (socket) => {
  logger.info(`Client WebSocket connecté: ${socket.id}`);

  socket.on('disconnect', () => {
    logger.info(`Client WebSocket déconnecté: ${socket.id}`);
  });

  // Joindre une room pour un incident spécifique
  socket.on('incident:join', (incidentId: string) => {
    socket.join(`incident:${incidentId}`);
    logger.debug(`Client ${socket.id} a rejoint la room incident:${incidentId}`);
  });

  // Quitter une room
  socket.on('incident:leave', (incidentId: string) => {
    socket.leave(`incident:${incidentId}`);
    logger.debug(`Client ${socket.id} a quitté la room incident:${incidentId}`);
  });
});

// Démarrer le serveur
const PORT = env.PORT;

httpServer.listen(PORT, () => {
  logger.info(`🚀 Serveur démarré sur le port ${PORT}`);
  logger.info(`📡 Environnement: ${env.NODE_ENV}`);
  logger.info(`🌐 Frontend URL: ${env.FRONTEND_URL}`);
});

// Gestion gracieuse de l'arrêt
process.on('SIGTERM', () => {
  logger.info('SIGTERM reçu, arrêt du serveur...');
  httpServer.close(() => {
    logger.info('Serveur arrêté');
    process.exit(0);
  });
});

export { io };

