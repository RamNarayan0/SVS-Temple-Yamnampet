import { Router, Request, Response } from 'express';
import { authenticate, optionalAuth, requireAdmin } from '../middleware/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';
import Payment from '../models/Payment.js';
import {
  createBookingPaymentOrder,
  createDonationPaymentOrder,
  verifyBookingPaymentSignature,
  verifyDonationPaymentSignature,
  processRazorpayWebhook,
  processRefund,
} from '../services/payment.service.js';

const router = Router();

// POST /api/payments/razorpay/order
router.post('/razorpay/order', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) {
      sendError(res, 'VALIDATION_ERROR', 'bookingId is required', 400);
      return;
    }

    const orderData = await createBookingPaymentOrder(bookingId, req.user?.userId);
    sendSuccess(res, orderData);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'PAYMENT_ORDER_ERROR', error.message || 'Failed to create payment order', 500);
    }
  }
});

// POST /api/payments/razorpay/verify
router.post('/razorpay/verify', optionalAuth, async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      orderId,
      razorpay_payment_id,
      paymentId,
      razorpay_signature,
      signature,
      bookingId,
    } = req.body;

    const targetOrderId = razorpay_order_id || orderId;
    const targetPaymentId = razorpay_payment_id || paymentId;
    const targetSignature = razorpay_signature || signature;

    if (!targetOrderId || !targetPaymentId) {
      sendError(res, 'VALIDATION_ERROR', 'Order ID and Payment ID are required', 400);
      return;
    }

    const result = await verifyBookingPaymentSignature({
      orderId: targetOrderId,
      paymentId: targetPaymentId,
      signature: targetSignature || 'dev_mock_signature',
      bookingId,
    });

    sendSuccess(res, result);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'VERIFICATION_ERROR', error.message || 'Payment verification failed', 500);
    }
  }
});

// POST /api/payments/razorpay/donation-order
router.post('/razorpay/donation-order', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { donationId } = req.body;
    if (!donationId) {
      sendError(res, 'VALIDATION_ERROR', 'donationId is required', 400);
      return;
    }

    const orderData = await createDonationPaymentOrder(donationId, req.user?.userId);
    sendSuccess(res, orderData);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'DONATION_ORDER_ERROR', error.message, 500);
    }
  }
});

// POST /api/payments/razorpay/donation-verify
router.post('/razorpay/donation-verify', optionalAuth, async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      orderId,
      razorpay_payment_id,
      paymentId,
      razorpay_signature,
      signature,
    } = req.body;

    const targetOrderId = razorpay_order_id || orderId;
    const targetPaymentId = razorpay_payment_id || paymentId;
    const targetSignature = razorpay_signature || signature;

    if (!targetOrderId || !targetPaymentId) {
      sendError(res, 'VALIDATION_ERROR', 'Order ID and Payment ID are required', 400);
      return;
    }

    const result = await verifyDonationPaymentSignature({
      orderId: targetOrderId,
      paymentId: targetPaymentId,
      signature: targetSignature || 'dev_mock_signature',
    });

    sendSuccess(res, result);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'DONATION_VERIFY_ERROR', error.message, 500);
    }
  }
});

// POST /api/payments/razorpay/webhook
router.post('/razorpay/webhook', async (req: Request, res: Response) => {
  try {
    const webhookSignature = req.headers['x-razorpay-signature'] as string;
    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    const result = await processRazorpayWebhook(rawBody, webhookSignature || '');
    sendSuccess(res, result);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'WEBHOOK_ERROR', error.message, 500);
    }
  }
});

// GET /api/payments/:id
router.get('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id)
      .populate('bookingId')
      .populate('donationId')
      .lean();

    if (!payment) {
      sendError(res, 'NOT_FOUND', 'Payment record not found', 404);
      return;
    }

    sendSuccess(res, { ...payment, id: (payment as any)._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// POST /api/payments/:id/refund (Admin Only)
router.post('/:id/refund', authenticate, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason, amount } = req.body;

    const result = await processRefund(id, reason, amount);
    sendSuccess(res, result);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'REFUND_ERROR', error.message, 500);
    }
  }
});

export default router;
