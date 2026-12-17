import { Router, Request, Response } from 'express';
import { optionalAuth } from '../middleware/auth.js';
import DonationCategory from '../models/DonationCategory.js';
import Donation from '../models/Donation.js';
import Payment from '../models/Payment.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = Router();

// GET /api/donations/categories
router.get('/categories', async (_req: Request, res: Response) => {
  try {
    const categories = await DonationCategory.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();

    const formatted = categories.map((c: any) => ({
      id: c._id.toString(),
      _id: c._id.toString(),
      name: c.name,
      name_te: c.nameTe,
      description: c.description,
      description_te: c.descriptionTe,
      display_order: c.displayOrder,
    }));

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// POST /api/donations
router.post('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const {
      category_id,
      categoryId,
      amount,
      donor_name,
      donorName,
      donor_phone,
      donorPhone,
      donor_email,
      donorEmail,
      message,
    } = req.body;

    const targetCategoryId = category_id || categoryId;
    const targetName = donor_name || donorName;
    const targetPhone = donor_phone || donorPhone;
    const targetEmail = donor_email || donorEmail;

    if (!targetCategoryId || !amount || !targetName || !targetPhone) {
      sendError(res, 'VALIDATION_ERROR', 'Category, amount, donor name, and phone are required', 400);
      return;
    }

    if (amount <= 0) {
      sendError(res, 'VALIDATION_ERROR', 'Donation amount must be greater than 0', 400);
      return;
    }

    const category = await DonationCategory.findById(targetCategoryId);
    if (!category) {
      sendError(res, 'NOT_FOUND', 'Donation category not found', 404);
      return;
    }

    // Generate receipt number
    const year = new Date().getFullYear();
    const count = await Donation.countDocuments();
    const receiptNumber = `RCPT-${year}-${String(count + 1).padStart(6, '0')}`;

    // Create Payment record
    const payment = await Payment.create({
      amount,
      currency: 'INR',
      status: 'SUCCESS', // demo / direct
      provider: 'MANUAL',
      signatureVerified: false,
    });

    // Create Donation record
    const donation = await Donation.create({
      donorId: req.user?.userId || undefined,
      categoryId: category._id,
      amount,
      donorName: targetName.trim(),
      donorPhone: targetPhone.trim(),
      donorEmail: targetEmail?.trim(),
      message: message?.trim(),
      paymentId: payment._id,
      paymentStatus: 'PAID',
      receiptNumber,
    });

    sendSuccess(
      res,
      {
        id: donation._id.toString(),
        receiptNumber,
        receipt_number: receiptNumber,
        amount,
        categoryName: category.name,
        category_name: category.name,
        donorName: donation.donorName,
        donor_name: donation.donorName,
        date: donation.createdAt,
        status: 'PAID',
      },
      201
    );
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/donations/receipt/:number
router.get('/receipt/:number', async (req: Request, res: Response) => {
  try {
    const { number } = req.params;
    const donation = await Donation.findOne({ receiptNumber: number })
      .populate('categoryId')
      .lean();

    if (!donation) {
      sendError(res, 'NOT_FOUND', 'Receipt not found', 404);
      return;
    }

    sendSuccess(res, {
      receiptNumber: donation.receiptNumber,
      receipt_number: donation.receiptNumber,
      amount: donation.amount,
      donorName: donation.donorName,
      donor_name: donation.donorName,
      donorEmail: donation.donorEmail,
      donor_email: donation.donorEmail,
      donorPhone: donation.donorPhone,
      donor_phone: donation.donorPhone,
      categoryName: (donation.categoryId as any)?.name || 'General Donation',
      category_name: (donation.categoryId as any)?.name || 'General Donation',
      date: (donation as any).createdAt,
      status: donation.paymentStatus,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;