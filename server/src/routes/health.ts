import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { isDbConnected } from '../config/database.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

// GET /health
router.get('/', (_req: Request, res: Response) => {
  const dbStatus = isDbConnected() ? 'ok' : 'disconnected';
  const memory = process.memoryUsage();

  sendSuccess(res, {
    status: dbStatus === 'ok' ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbStatus,
    mongooseState: mongoose.connection.readyState, // 1 = connected
    memory: {
      rss: memory.rss,
      heapTotal: memory.heapTotal,
      heapUsed: memory.heapUsed,
      external: memory.external,
      arrayBuffers: memory.arrayBuffers,
    },
  });
});

export default router;