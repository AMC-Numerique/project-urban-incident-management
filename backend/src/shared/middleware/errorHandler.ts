import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../errors';
import logger from '../logger';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Si c'est une erreur opérationnelle (AppError), on la gère proprement
  if (err instanceof AppError && err.isOperational) {
    logger.warn(`Erreur opérationnelle: ${err.message}`, {
      statusCode: err.statusCode,
      path: req.path,
      method: req.method,
    });

    const errorResponse: any = {
      message: err.message,
    };

    if (err instanceof ValidationError && err.details) {
      errorResponse.details = err.details;
    }

    return res.status(err.statusCode).json({
      success: false,
      error: errorResponse,
    });
  }

  // Erreur inattendue (bug)
  logger.error('Erreur inattendue:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  return res.status(500).json({
    success: false,
    error: {
      message: 'Une erreur interne est survenue',
      ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    },
  });
};

