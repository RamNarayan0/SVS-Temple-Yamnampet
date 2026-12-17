import { Router, Request, Response } from 'express';
import Schedule from '../models/Schedule.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// GET /api/schedule/today
router.get('/today', async (_req: Request, res: Response) => {
  try {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0-6
    const todayStr = today.toISOString().split('T')[0];

    // Check for temporary overrides for today's date
    const overrides = await Schedule.find({
      date: todayStr,
      type: 'TEMPORARY_OVERRIDE',
      isActive: true,
    })
      .sort({ startTime: 1 })
      .lean();

    if (overrides.length > 0) {
      const formatted = overrides.map((s: any) => ({
        id: s._id.toString(),
        event_name: s.title,
        event_name_te: s.titleTe,
        title: s.title,
        title_te: s.titleTe,
        start_time: s.startTime,
        end_time: s.endTime,
        startTime: s.startTime,
        endTime: s.endTime,
        description: s.description,
        is_override: true,
        reason: s.reason,
      }));
      sendSuccess(res, { schedules: formatted, is_override: true, date: todayStr });
      return;
    }

    // Default: regular schedule for this day of week
    const regularSchedules = await Schedule.find({
      dayOfWeek,
      isActive: true,
      type: { $ne: 'TEMPORARY_OVERRIDE' },
    })
      .sort({ displayOrder: 1, startTime: 1 })
      .lean();

    const formatted = regularSchedules.map((s: any) => ({
      id: s._id.toString(),
      event_name: s.title,
      event_name_te: s.titleTe,
      title: s.title,
      title_te: s.titleTe,
      start_time: s.startTime,
      end_time: s.endTime,
      startTime: s.startTime,
      endTime: s.endTime,
      description: s.description,
      is_override: false,
    }));

    sendSuccess(res, { schedules: formatted, is_override: false, date: todayStr, day_of_week: dayOfWeek });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/schedule/week
router.get('/week', async (_req: Request, res: Response) => {
  try {
    const allSchedules = await Schedule.find({
      isActive: true,
      type: { $ne: 'TEMPORARY_OVERRIDE' },
    })
      .sort({ dayOfWeek: 1, displayOrder: 1, startTime: 1 })
      .lean();

    const weekSchedule: Record<number, any[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };

    for (const item of allSchedules) {
      const d = item.dayOfWeek ?? 0;
      if (!weekSchedule[d]) weekSchedule[d] = [];
      weekSchedule[d].push({
        id: (item as any)._id.toString(),
        event_name: item.title,
        event_name_te: item.titleTe,
        title: item.title,
        title_te: item.titleTe,
        start_time: item.startTime,
        end_time: item.endTime,
        description: item.description,
      });
    }

    sendSuccess(res, weekSchedule);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/schedule
router.get('/', async (_req: Request, res: Response) => {
  try {
    const schedules = await Schedule.find({ isActive: true })
      .sort({ dayOfWeek: 1, displayOrder: 1, startTime: 1 })
      .lean();

    const formatted = schedules.map((s: any) => ({
      id: s._id.toString(),
      event_name: s.title,
      event_name_te: s.titleTe,
      title: s.title,
      title_te: s.titleTe,
      day_of_week: s.dayOfWeek,
      start_time: s.startTime,
      end_time: s.endTime,
      description: s.description,
      type: s.type,
      date: s.date,
    }));

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;