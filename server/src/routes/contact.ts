import { Router, Request, Response } from 'express';
import ContactMessage from '../models/ContactMessage.js';
import { contactLimiter } from '../middleware/rateLimiter.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// POST /api/contact
router.post('/', contactLimiter, async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !phone || !subject || !message) {
      sendError(res, 'VALIDATION_ERROR', 'Name, phone, subject, and message are required', 400);
      return;
    }

    const contact = await ContactMessage.create({
      name: name.trim(),
      email: email?.trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      message: message.trim(),
      status: 'NEW',
    });

    sendSuccess(
      res,
      {
        id: contact._id.toString(),
        message: 'Your message has been received. Temple administration will get back to you.',
      },
      201
    );
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;