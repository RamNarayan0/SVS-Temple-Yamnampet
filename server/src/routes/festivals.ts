import { Router, Request, Response } from 'express';
import Festival from '../models/Festival.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';

const router = Router();

// GET /api/festivals
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));

    const filter: any = { isPublished: true };
    if (status) filter.status = status;

    const total = await Festival.countDocuments(filter);
    const festivals = await Festival.find(filter)
      .sort({ startDate: 1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = festivals.map((f: any) => ({
      id: f._id.toString(),
      _id: f._id.toString(),
      slug: f.slug,
      name: f.name,
      name_te: f.teluguName,
      teluguName: f.teluguName,
      description: f.description,
      description_te: f.descriptionTe,
      image_url: f.bannerImage,
      bannerImage: f.bannerImage,
      start_date: f.startDate,
      startDate: f.startDate,
      end_date: f.endDate,
      endDate: f.endDate,
      status: f.status,
      isVerified: f.isVerified,
      schedule: f.schedule || [],
      created_at: f.createdAt,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/festivals/:slug
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    let festival = await Festival.findOne({ slug, isPublished: true })
      .populate('relatedSevas')
      .lean();

    if (!festival && slug.match(/^[0-9a-fA-F]{24}$/)) {
      festival = await Festival.findOne({ _id: slug, isPublished: true })
        .populate('relatedSevas')
        .lean();
    }

    if (!festival) {
      sendError(res, 'NOT_FOUND', 'Festival not found', 404);
      return;
    }

    const formatted = {
      id: (festival as any)._id.toString(),
      _id: (festival as any)._id.toString(),
      slug: festival.slug,
      name: festival.name,
      name_te: festival.teluguName,
      teluguName: festival.teluguName,
      description: festival.description,
      description_te: festival.descriptionTe,
      image_url: festival.bannerImage,
      bannerImage: festival.bannerImage,
      start_date: festival.startDate,
      startDate: festival.startDate,
      end_date: festival.endDate,
      endDate: festival.endDate,
      status: festival.status,
      isVerified: festival.isVerified,
      schedule: festival.schedule || [],
      related_sevas: festival.relatedSevas || [],
      relatedSevas: festival.relatedSevas || [],
      created_at: (festival as any).createdAt,
    };

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;