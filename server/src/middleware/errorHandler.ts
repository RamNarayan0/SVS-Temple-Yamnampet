import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env.js';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  console.error('Error:', err.message);
  
  if (!config.isProduction()) {
    console.error(err.stack);
  }
  
  // Don't expose internal errors in production
  const message = config.isProduction() 
    ? 'An internal server error occurred' 
    : err.message;
  
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message,
    },
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  });
}