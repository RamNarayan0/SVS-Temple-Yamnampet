import { Router, Request, Response } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { bookingLimiter } from '../middleware/rateLimiter.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { createBooking, cancelBooking } from '../services/booking.service.js';
import Booking from '../models/Booking.js';
import { generateQrCode } from '../utils/qr.js';

const router = Router();

// POST /api/bookings
router.post('/', bookingLimiter, optionalAuth, async (req: Request, res: Response) => {
  try {
    const {
      seva_id,
      sevaId,
      slot_id,
      slotId,
      date,
      num_devotees,
      numDevotees,
      devotee_name,
      devoteeName,
      devotee_phone,
      devoteePhone,
      devotee_email,
      devoteeEmail,
      gothram,
      notes,
      participants,
      devotees,
    } = req.body;

    const targetSevaId = seva_id || sevaId;
    const targetSlotId = slot_id || slotId;
    const targetNumDevotees = num_devotees || numDevotees || 1;
    const targetName = devotee_name || devoteeName;
    const targetPhone = devotee_phone || devoteePhone;
    const targetEmail = devotee_email || devoteeEmail;
    const targetDevotees = participants || devotees || (targetName ? [{ name: targetName, gothram }] : []);

    if (!targetSevaId || !targetSlotId || !date || !targetName || !targetPhone) {
      sendError(
        res,
        'VALIDATION_ERROR',
        'Seva ID, Slot ID, Date, Devotee Name, and Devotee Phone are required',
        400
      );
      return;
    }

    if (targetNumDevotees < 1 || targetNumDevotees > 10) {
      sendError(res, 'VALIDATION_ERROR', 'Number of devotees must be between 1 and 10', 400);
      return;
    }

    const result = await createBooking({
      sevaId: targetSevaId,
      slotId: targetSlotId,
      date,
      numDevotees: targetNumDevotees,
      devoteeName: targetName,
      devoteePhone: targetPhone,
      devoteeEmail: targetEmail,
      gothram,
      notes,
      devotees: targetDevotees,
      userId: req.user?.userId,
    });

    sendSuccess(res, result, 201);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'BOOKING_ERROR', error.message || 'Failed to create booking', 500);
    }
  }
});

// GET /api/bookings/my & /api/bookings/my-bookings
router.get(['/my', '/my-bookings'], authenticate, async (req: Request, res: Response) => {
  try {
    const bookings = await Booking.find({ userId: req.user!.userId })
      .populate('sevaId')
      .populate('slotId')
      .sort({ createdAt: -1 })
      .lean();

    const formatted = bookings.map((b: any) => ({
      id: b._id.toString(),
      _id: b._id.toString(),
      booking_id: b.bookingId,
      bookingId: b.bookingId,
      receiptNumber: b.receiptNumber,
      date: b.bookingDate,
      bookingDate: b.bookingDate,
      num_devotees: b.devotees?.length || 1,
      numDevotees: b.devotees?.length || 1,
      total_amount: b.totalAmount,
      totalAmount: b.totalAmount,
      status: b.bookingStatus,
      bookingStatus: b.bookingStatus,
      payment_status: b.paymentStatus,
      paymentStatus: b.paymentStatus,
      razorpayPaymentId: b.razorpayPaymentId,
      qr_token: b.qrToken,
      qrToken: b.qrToken,
      devotee_name: b.devoteeName,
      devoteeName: b.devoteeName,
      devotee_phone: b.devoteePhone,
      devoteePhone: b.devoteePhone,
      devotee_email: b.devoteeEmail,
      devoteeEmail: b.devoteeEmail,
      created_at: b.createdAt,
      seva_name: b.sevaId?.name || 'Seva',
      seva_slug: b.sevaId?.slug || '',
      start_time: b.slotId?.startTime || '',
      end_time: b.slotId?.endTime || '',
    }));

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/bookings/:id
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let booking = await Booking.findOne({ bookingId: id })
      .populate('sevaId')
      .populate('slotId')
      .lean();

    if (!booking && id.match(/^[0-9a-fA-F]{24}$/)) {
      booking = await Booking.findById(id)
        .populate('sevaId')
        .populate('slotId')
        .lean();
    }

    if (!booking) {
      sendError(res, 'NOT_FOUND', 'Booking not found', 404);
      return;
    }

    const qrCodeDataUrl = await generateQrCode((booking as any).qrToken);

    const formatted = {
      id: (booking as any)._id.toString(),
      _id: (booking as any)._id.toString(),
      booking_id: booking.bookingId,
      bookingId: booking.bookingId,
      receiptNumber: booking.receiptNumber,
      date: booking.bookingDate,
      bookingDate: booking.bookingDate,
      num_devotees: booking.devotees?.length || 1,
      numDevotees: booking.devotees?.length || 1,
      total_amount: booking.totalAmount,
      totalAmount: booking.totalAmount,
      status: booking.bookingStatus,
      bookingStatus: booking.bookingStatus,
      payment_status: booking.paymentStatus,
      paymentStatus: booking.paymentStatus,
      razorpayOrderId: booking.razorpayOrderId,
      razorpayPaymentId: booking.razorpayPaymentId,
      qr_token: booking.qrToken,
      qrToken: booking.qrToken,
      qr_code: qrCodeDataUrl,
      qrCode: qrCodeDataUrl,
      devotee_name: booking.devoteeName,
      devoteeName: booking.devoteeName,
      devotee_phone: booking.devoteePhone,
      devoteePhone: booking.devoteePhone,
      devotee_email: booking.devoteeEmail,
      devoteeEmail: booking.devoteeEmail,
      gothram: booking.gothram,
      devotees: booking.devotees,
      notes: booking.notes,
      checkInStatus: booking.checkInStatus,
      created_at: (booking as any).createdAt,
      seva: booking.sevaId,
      slot: booking.slotId,
      seva_name: (booking.sevaId as any)?.name || 'Seva',
      seva_name_te: (booking.sevaId as any)?.teluguName,
      start_time: (booking.slotId as any)?.startTime || '',
      end_time: (booking.slotId as any)?.endTime || '',
      reporting_time: (booking.sevaId as any)?.reportingTime,
      reporting_location: (booking.sevaId as any)?.reportingLocation || 'Pending verification by temple administration.',
      instructions: (booking.sevaId as any)?.instructions || 'Please arrive 15 minutes before the scheduled time. Pending verification by temple administration.',
      dress_code: (booking.sevaId as any)?.dressCode || 'Traditional attire recommended.',
    };

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// POST /api/bookings/:id/cancel
router.post('/:id/cancel', authenticate, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await cancelBooking(id, req.user!.userId, req.user!.role);
    sendSuccess(res, result);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'CANCEL_ERROR', error.message || 'Failed to cancel booking', 500);
    }
  }
});

// POST /api/bookings/verify-qr
router.post('/verify-qr', authenticate, async (req: Request, res: Response) => {
  try {
    const { qr_token, qrToken } = req.body;
    const token = qr_token || qrToken;

    if (!token) {
      sendError(res, 'VALIDATION_ERROR', 'QR token is required', 400);
      return;
    }

    const booking = await Booking.findOne({ qrToken: token })
      .populate('sevaId')
      .populate('slotId');

    if (!booking) {
      sendError(res, 'INVALID_QR', 'Invalid QR code — booking not found', 404);
      return;
    }

    if (booking.bookingStatus !== 'CONFIRMED') {
      sendError(res, 'INVALID_STATUS', `Booking is ${booking.bookingStatus}`, 400);
      return;
    }

    booking.checkInStatus = 'CHECKED_IN';
    await booking.save();

    sendSuccess(res, {
      verified: true,
      booking_id: booking.bookingId,
      receiptNumber: booking.receiptNumber,
      seva_name: (booking.sevaId as any)?.name,
      date: booking.bookingDate,
      devotee_name: booking.devoteeName,
      num_devotees: booking.devotees.length,
      check_in_status: 'CHECKED_IN',
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;