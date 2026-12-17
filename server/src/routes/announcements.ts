import { Router, Request, Response } from 'express';
import Announcement from '../models/Announcement.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';

const router = Router();

// GET /api/announcements
router.get('/', async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20', type } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));

    const filter: any = { isPublished: true };
    if (type) filter.type = type;

    const total = await Announcement.countDocuments(filter);
    const announcements = await Announcement.find(filter)
      .sort({ isEmergency: -1, isPinned: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = announcements.map((a: any) => ({
      id: a._id.toString(),
      _id: a._id.toString(),
      title: a.title,
      title_te: a.titleTe,
      content: a.description,
      description: a.description,
      description_te: a.descriptionTe,
      category: a.type,
      type: a.type,
      priority: a.priority,
      is_pinned: a.isPinned ? 1 : 0,
      isPinned: a.isPinned,
      is_emergency: a.isEmergency ? 1 : 0,
      isEmergency: a.isEmergency,
      start_date: a.startDate,
      startDate: a.startDate,
      end_date: a.endDate,
      endDate: a.endDate,
      created_at: a.createdAt,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/announcements/emergency
router.get('/emergency', async (_req: Request, res: Response) => {
  try {
    const emergency = await Announcement.findOne({
      isPublished: true,
      isEmergency: true,
    })
      .sort({ createdAt: -1 })
      .lean();

    if (!emergency) {
      sendSuccess(res, null);
      return;
    }

    sendSuccess(res, {
      id: (emergency as any)._id.toString(),
      _id: (emergency as any)._id.toString(),
      title: emergency.title,
      title_te: emergency.titleTe,
      content: emergency.description,
      description: emergency.description,
      priority: emergency.priority,
      created_at: (emergency as any).createdAt,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;