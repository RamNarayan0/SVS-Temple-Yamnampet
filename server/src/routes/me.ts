import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Donation from '../models/Donation.js';
import Notification from '../models/Notification.js';
import { cancelBooking } from '../services/booking.service.js';
import { generateQrCode } from '../utils/qr.js';

const router = Router();

// Require authentication for all /api/me routes
router.use(authenticate);

// -------------------------------------------------------------
// 1. DEVOTEE ACCOUNT OVERVIEW DASHBOARD
// -------------------------------------------------------------
router.get('/overview', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const todayStr = new Date().toISOString().split('T')[0];

    const [upcomingCount, pastCount, cancelledCount, donationsAgg, nextBooking, recentBookings] =
      await Promise.all([
        Booking.countDocuments({
          userId,
          bookingStatus: 'CONFIRMED',
          bookingDate: { $gte: todayStr },
        }),
        Booking.countDocuments({
          userId,
          $or: [
            { bookingStatus: 'COMPLETED' },
            { bookingStatus: 'CONFIRMED', bookingDate: { $lt: todayStr } },
          ],
        }),
        Booking.countDocuments({
          userId,
          bookingStatus: { $in: ['CANCELLED', 'REFUNDED'] },
        }),
        Donation.aggregate([
          { $match: { donorId: userId, paymentStatus: 'PAID' } },
          { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        ]),
        Booking.findOne({
          userId,
          bookingStatus: 'CONFIRMED',
          bookingDate: { $gte: todayStr },
        })
          .sort({ bookingDate: 1, startTimeSnapshot: 1 })
          .populate('sevaId', 'slug image')
          .lean(),
        Booking.find({ userId })
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    let formattedNextBooking: any = null;
    if (nextBooking) {
      const qrCode = await generateQrCode((nextBooking as any).qrToken);
      formattedNextBooking = {
        id: (nextBooking as any)._id.toString(),
        bookingId: nextBooking.bookingId,
        receiptNumber: nextBooking.receiptNumber,
        sevaName: nextBooking.sevaNameSnapshot || (nextBooking.sevaId as any)?.name || 'Seva',
        sevaTeluguName: nextBooking.sevaTeluguNameSnapshot,
        date: nextBooking.bookingDate,
        startTime: nextBooking.startTimeSnapshot,
        endTime: nextBooking.endTimeSnapshot,
        devotees: nextBooking.devotees?.length || 1,
        totalAmount: nextBooking.totalAmount,
        status: nextBooking.bookingStatus,
        paymentStatus: nextBooking.paymentStatus,
        checkInStatus: nextBooking.checkInStatus,
        qrCode,
        instructions: nextBooking.instructionsSnapshot,
        reportingLocation: nextBooking.reportingLocationSnapshot,
      };
    }

    const formattedRecentBookings = recentBookings.map((b: any) => ({
      id: b._id.toString(),
      bookingId: b.bookingId,
      sevaName: b.sevaNameSnapshot || 'Seva',
      date: b.bookingDate,
      startTime: b.startTimeSnapshot,
      endTime: b.endTimeSnapshot,
      devotees: b.devotees?.length || 1,
      totalAmount: b.totalAmount,
      status: b.bookingStatus,
      paymentStatus: b.paymentStatus,
      checkInStatus: b.checkInStatus,
      createdAt: b.createdAt,
    }));

    sendSuccess(res, {
      stats: {
        upcoming: upcomingCount,
        past: pastCount,
        cancelled: cancelledCount,
        totalDonations: donationsAgg[0]?.total || 0,
        donationsCount: donationsAgg[0]?.count || 0,
      },
      nextBooking: formattedNextBooking,
      recentBookings: formattedRecentBookings,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 2. DEVOTEE BOOKINGS LIST (UPCOMING / PAST / CANCELLED / ALL)
// -------------------------------------------------------------
router.get('/bookings', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const {
      tab = 'upcoming',
      search,
      dateRange,
      page = '1',
      limit = '10',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 10));
    const todayStr = new Date().toISOString().split('T')[0];

    const filter: any = { userId };

    // Tab Filters
    if (tab === 'upcoming') {
      filter.bookingStatus = { $in: ['CONFIRMED', 'HOLD', 'PENDING_PAYMENT'] };
      filter.bookingDate = { $gte: todayStr };
    } else if (tab === 'past') {
      filter.$or = [
        { bookingStatus: 'COMPLETED' },
        { bookingStatus: 'CONFIRMED', bookingDate: { $lt: todayStr } },
      ];
    } else if (tab === 'cancelled') {
      filter.bookingStatus = { $in: ['CANCELLED', 'EXPIRED', 'REFUNDED', 'REFUND_PENDING'] };
    }

    // Search query (by Booking ID or Seva Name)
    if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { bookingId: searchRegex },
          { sevaNameSnapshot: searchRegex },
          { devoteeName: searchRegex },
        ],
      });
    }

    // Date Range Filter (e.g. today, 7days, 30days, 6months, thisyear)
    if (dateRange && dateRange !== 'all') {
      const now = new Date();
      let pastDate = new Date();

      if (dateRange === 'today') {
        filter.bookingDate = todayStr;
      } else if (dateRange === '7days') {
        pastDate.setDate(now.getDate() - 7);
        filter.bookingDate = { $gte: pastDate.toISOString().split('T')[0] };
      } else if (dateRange === '30days') {
        pastDate.setDate(now.getDate() - 30);
        filter.bookingDate = { $gte: pastDate.toISOString().split('T')[0] };
      } else if (dateRange === '6months') {
        pastDate.setMonth(now.getMonth() - 6);
        filter.bookingDate = { $gte: pastDate.toISOString().split('T')[0] };
      } else if (dateRange === 'thisyear') {
        filter.bookingDate = { $gte: `${now.getFullYear()}-01-01` };
      }
    }

    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .sort({ bookingDate: tab === 'upcoming' ? 1 : -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('sevaId', 'slug image category')
      .lean();

    const formatted = await Promise.all(
      bookings.map(async (b: any) => {
        let qrCode: string | undefined;
        if (b.bookingStatus === 'CONFIRMED') {
          qrCode = await generateQrCode(b.qrToken);
        }

        const isPast = b.bookingDate < todayStr;
        const computedStatus =
          b.bookingStatus === 'CONFIRMED' && isPast ? 'COMPLETED' : b.bookingStatus;

        return {
          id: b._id.toString(),
          _id: b._id.toString(),
          bookingId: b.bookingId,
          receiptNumber: b.receiptNumber,
          sevaId: b.sevaId?._id?.toString() || b.sevaId?.toString(),
          sevaSlug: b.sevaId?.slug || '',
          sevaName: b.sevaNameSnapshot || b.sevaId?.name || 'Seva',
          sevaTeluguName: b.sevaTeluguNameSnapshot,
          category: b.sevaCategorySnapshot || b.sevaId?.category || 'DAILY_SEVA',
          date: b.bookingDate,
          startTime: b.startTimeSnapshot,
          endTime: b.endTimeSnapshot,
          numDevotees: b.devotees?.length || 1,
          devoteeName: b.devoteeName,
          devoteePhone: b.devoteePhone,
          devoteeEmail: b.devoteeEmail,
          gothram: b.gothram,
          totalAmount: b.totalAmount,
          status: computedStatus,
          bookingStatus: computedStatus,
          paymentStatus: b.paymentStatus,
          checkInStatus: b.checkInStatus || 'NOT_CHECKED_IN',
          razorpayPaymentId: b.razorpayPaymentId,
          qrToken: b.qrToken,
          qrCode,
          instructions: b.instructionsSnapshot,
          reportingLocation: b.reportingLocationSnapshot,
          cancelledAt: b.cancelledAt,
          cancellationReason: b.cancellationReason,
          createdAt: b.createdAt,
        };
      })
    );

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 3. SINGLE BOOKING RECORD (OWNERSHIP VERIFIED)
// -------------------------------------------------------------
router.get('/bookings/:bookingId', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { bookingId } = req.params;

    let booking = await Booking.findOne({ bookingId, userId })
      .populate('sevaId')
      .lean();

    if (!booking && bookingId.match(/^[0-9a-fA-F]{24}$/)) {
      booking = await Booking.findOne({ _id: bookingId, userId })
        .populate('sevaId')
        .lean();
    }

    if (!booking) {
      sendError(res, 'NOT_FOUND', 'Booking not found or unauthorized', 404);
      return;
    }

    const qrCode = await generateQrCode((booking as any).qrToken);
    const todayStr = new Date().toISOString().split('T')[0];
    const isPast = booking.bookingDate < todayStr;
    const computedStatus =
      booking.bookingStatus === 'CONFIRMED' && isPast ? 'COMPLETED' : booking.bookingStatus;

    const formatted = {
      id: (booking as any)._id.toString(),
      _id: (booking as any)._id.toString(),
      bookingId: booking.bookingId,
      receiptNumber: booking.receiptNumber,
      sevaId: (booking.sevaId as any)?._id?.toString() || booking.sevaId?.toString(),
      sevaSlug: (booking.sevaId as any)?.slug || '',
      sevaName: booking.sevaNameSnapshot || (booking.sevaId as any)?.name || 'Seva',
      sevaTeluguName: booking.sevaTeluguNameSnapshot,
      category: booking.sevaCategorySnapshot,
      date: booking.bookingDate,
      startTime: booking.startTimeSnapshot,
      endTime: booking.endTimeSnapshot,
      numDevotees: booking.devotees?.length || 1,
      devotees: booking.devotees,
      devoteeName: booking.devoteeName,
      devoteePhone: booking.devoteePhone,
      devoteeEmail: booking.devoteeEmail,
      gothram: booking.gothram,
      notes: booking.notes,
      totalAmount: booking.totalAmount,
      status: computedStatus,
      bookingStatus: computedStatus,
      paymentStatus: booking.paymentStatus,
      checkInStatus: booking.checkInStatus || 'NOT_CHECKED_IN',
      razorpayOrderId: booking.razorpayOrderId,
      razorpayPaymentId: booking.razorpayPaymentId,
      qrToken: booking.qrToken,
      qrCode,
      instructions: booking.instructionsSnapshot,
      reportingLocation: booking.reportingLocationSnapshot,
      cancelledAt: booking.cancelledAt,
      cancellationReason: booking.cancellationReason,
      refundDetails: booking.refundDetails,
      createdAt: (booking as any).createdAt,
    };

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 4. CANCEL BOOKING
// -------------------------------------------------------------
router.post('/bookings/:bookingId/cancel', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { bookingId } = req.params;
    const { reason } = req.body;

    const result = await cancelBooking(bookingId, userId, req.user!.role, reason);
    sendSuccess(res, result);
  } catch (error: any) {
    if (error.status) {
      sendError(res, error.code, error.message, error.status);
    } else {
      sendError(res, 'CANCEL_ERROR', error.message || 'Failed to cancel booking', 500);
    }
  }
});

// -------------------------------------------------------------
// 5. PAYMENT HISTORY
// -------------------------------------------------------------
router.get('/payments', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 20));

    const total = await Payment.countDocuments({ userId });
    const payments = await Payment.find({ userId })
      .populate('bookingId', 'bookingId sevaNameSnapshot bookingDate totalAmount')
      .populate('donationId', 'receiptNumber donorName categoryId')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = payments.map((p: any) => ({
      id: p._id.toString(),
      orderId: p.razorpayOrderId,
      paymentId: p.razorpayPaymentId || '',
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      refundStatus: p.refundStatus,
      refundAmount: p.refundAmount,
      type: p.bookingId ? 'Seva Booking' : p.donationId ? 'Temple Donation' : 'Other',
      referenceId: (p.bookingId as any)?.bookingId || (p.donationId as any)?.receiptNumber || '',
      serviceName: (p.bookingId as any)?.sevaNameSnapshot || 'Temple Offering',
      date: p.createdAt,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 6. DONATION HISTORY
// -------------------------------------------------------------
router.get('/donations', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 20));

    const total = await Donation.countDocuments({ donorId: userId });
    const donations = await Donation.find({ donorId: userId })
      .populate('categoryId', 'name nameTe')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = donations.map((d: any) => ({
      id: d._id.toString(),
      receiptNumber: d.receiptNumber,
      categoryName: d.categoryId?.name || 'General Donation',
      categoryNameTe: d.categoryId?.nameTe,
      amount: d.amount,
      status: d.paymentStatus,
      paymentId: d.razorpayPaymentId,
      date: d.createdAt,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 7. DOWNLOADABLE RECEIPTS (BOOKINGS + DONATIONS)
// -------------------------------------------------------------
router.get('/receipts', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const [bookings, donations] = await Promise.all([
      Booking.find({ userId, paymentStatus: 'PAID', receiptNumber: { $exists: true } })
        .sort({ createdAt: -1 })
        .lean(),
      Donation.find({ donorId: userId, paymentStatus: 'PAID' })
        .populate('categoryId', 'name')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const bookingReceipts = bookings.map((b: any) => ({
      type: 'BOOKING',
      receiptNumber: b.receiptNumber,
      referenceId: b.bookingId,
      serviceName: b.sevaNameSnapshot || 'Seva',
      amount: b.totalAmount,
      date: b.bookingDate,
      paymentId: b.razorpayPaymentId || 'N/A',
      payerName: b.devoteeName,
      createdAt: b.createdAt,
    }));

    const donationReceipts = donations.map((d: any) => ({
      type: 'DONATION',
      receiptNumber: d.receiptNumber,
      referenceId: d.receiptNumber,
      serviceName: d.categoryId?.name || 'Temple Donation',
      amount: d.amount,
      date: d.createdAt,
      paymentId: d.razorpayPaymentId || 'N/A',
      payerName: d.donorName,
      createdAt: d.createdAt,
    }));

    const allReceipts = [...bookingReceipts, ...donationReceipts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    sendSuccess(res, allReceipts);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 8. DEVOTEE NOTIFICATIONS
// -------------------------------------------------------------
router.get('/notifications', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    sendSuccess(
      res,
      notifications.map((n: any) => ({
        id: n._id.toString(),
        type: n.type,
        title: n.title,
        message: n.message,
        isRead: n.isRead,
        createdAt: n.createdAt,
      }))
    );
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;
