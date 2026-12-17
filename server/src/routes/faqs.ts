import { Router, Request, Response } from 'express';
import FAQ from '../models/FAQ.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// GET /api/faqs
router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;

    const filter: any = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      filter.$or = [
        { question: searchRegex },
        { questionTe: searchRegex },
        { answer: searchRegex },
        { answerTe: searchRegex },
      ];
    }

    const faqs = await FAQ.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const formatted = faqs.map((f: any) => ({
      id: f._id.toString(),
      _id: f._id.toString(),
      question: f.question,
      question_te: f.questionTe,
      answer: f.answer,
      answer_te: f.answerTe,
      category: f.category,
      display_order: f.displayOrder,
    }));

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;