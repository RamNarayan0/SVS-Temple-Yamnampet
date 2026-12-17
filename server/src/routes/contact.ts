import { Router, Request, Response } from 'express';
import ContactMessage from '../models/ContactMessage.js';
import TempleSettings from '../models/TempleSettings.js';
import { contactLimiter } from '../middleware/rateLimiter.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// GET /api/contact - Temple contact metadata
router.get('/', async (_req: Request, res: Response) => {
  try {
    const settings = await TempleSettings.findOne().lean();
    sendSuccess(res, {
      templeName: settings?.templeName || 'Sri Ranganatha Swamy Temple',
      templeNameTe: settings?.templeNameTe || 'శ్రీ రంగనాథ స్వామి దేవాలయం',
      phone: settings?.phone || '+91 98765 43210',
      email: settings?.email || 'contact@sriranganadhaswamytemple.org',
      address: settings?.address || 'Sri Ranganatha Swamy Temple Complex, Yamnampet, Ghatkesar',
      openingTime: settings?.openingTime || '05:30',
      closingTime: settings?.closingTime || '20:30',
      socialLinks: settings?.socialLinks || {},
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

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