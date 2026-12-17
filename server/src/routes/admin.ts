import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';

import User from '../models/User.js';
import Seva from '../models/Seva.js';
import SevaSlot from '../models/SevaSlot.js';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Donation from '../models/Donation.js';
import DonationCategory from '../models/DonationCategory.js';
import Festival from '../models/Festival.js';
import Announcement from '../models/Announcement.js';
import Schedule from '../models/Schedule.js';
import GalleryAlbum from '../models/GalleryAlbum.js';
import GalleryImage from '../models/GalleryImage.js';
import FAQ from '../models/FAQ.js';
import ContactMessage from '../models/ContactMessage.js';
import TempleSettings from '../models/TempleSettings.js';
import AuditLog from '../models/AuditLog.js';

const router = Router();

// Apply auth and admin check to all admin routes
router.use(authenticate, requireAdmin);

// Helper for audit logging
async function logAction(adminId: string, action: string, targetType: string, targetId?: string, metadata?: any) {
  try {
    await AuditLog.create({
      adminId,
      action,
      targetType,
      targetId,
      metadata,
    });
  } catch (err) {
    console.error('Audit logging failed:', err);
  }
}

// -------------------------------------------------------------
// 1. DASHBOARD STATS
// -------------------------------------------------------------
router.get('/dashboard', async (_req: Request, res: Response) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    const [
      totalBookings,
      todayBookings,
      totalDonationsAgg,
      activeSevas,
      upcomingFestivals,
      unreadMessages,
      recentBookings,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ bookingDate: todayStr }),
      Donation.aggregate([
        { $match: { paymentStatus: 'PAID' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Seva.countDocuments({ isPublished: true }),
      Festival.countDocuments({ status: { $in: ['UPCOMING', 'ONGOING'] } }),
      ContactMessage.countDocuments({ status: 'NEW' }),
      Booking.find()
        .populate('sevaId', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const donationTotal = totalDonationsAgg[0]?.total || 0;
    const donationCount = totalDonationsAgg[0]?.count || 0;

    const formattedRecentBookings = recentBookings.map((b: any) => ({
      id: b._id.toString(),
      _id: b._id.toString(),
      bookingId: b.bookingId,
      booking_id: b.bookingId,
      sevaName: b.sevaId?.name || 'Seva',
      devoteeName: b.devoteeName,
      devotee_name: b.devoteeName,
      date: b.bookingDate,
      bookingDate: b.bookingDate,
      totalAmount: b.totalAmount,
      total_amount: b.totalAmount,
      status: b.bookingStatus,
      bookingStatus: b.bookingStatus,
      paymentStatus: b.paymentStatus,
      payment_status: b.paymentStatus,
      checkInStatus: b.checkInStatus,
    }));

    sendSuccess(res, {
      totalBookings,
      todayBookings,
      totalDonations: donationTotal,
      donationCount,
      activeSevas,
      upcomingFestivals,
      unreadMessages,
      recentBookings: formattedRecentBookings,
    });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 2. SEVAS CRUD
// -------------------------------------------------------------
router.get('/sevas', async (_req: Request, res: Response) => {
  try {
    const sevas = await Seva.find().sort({ displayOrder: 1, createdAt: -1 }).lean();
    sendSuccess(res, sevas.map((s: any) => ({ ...s, id: s._id.toString() })));
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.post('/sevas', async (req: Request, res: Response) => {
  try {
    const data = req.body;
    if (!data.name || !data.slug) {
      sendError(res, 'VALIDATION_ERROR', 'Name and Slug are required', 400);
      return;
    }

    const existing = await Seva.findOne({ slug: data.slug });
    if (existing) {
      sendError(res, 'EXISTS', 'A Seva with this slug already exists', 409);
      return;
    }

    const newSeva = await Seva.create(data);
    await logAction(req.user!.userId, 'CREATE', 'SEVA', newSeva._id.toString(), { name: newSeva.name });
    sendSuccess(res, { ...newSeva.toObject(), id: newSeva._id.toString() }, 201);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.put('/sevas/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updated = await Seva.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) {
      sendError(res, 'NOT_FOUND', 'Seva not found', 404);
      return;
    }

    await logAction(req.user!.userId, 'UPDATE', 'SEVA', id, req.body);
    sendSuccess(res, { ...updated.toObject(), id: updated._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.delete('/sevas/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // Soft delete/unpublish to preserve booking references
    const updated = await Seva.findByIdAndUpdate(id, { isPublished: false }, { new: true });
    if (!updated) {
      sendError(res, 'NOT_FOUND', 'Seva not found', 404);
      return;
    }

    await logAction(req.user!.userId, 'UNPUBLISH', 'SEVA', id);
    sendSuccess(res, { message: 'Seva unpublished successfully' });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 3. SEVA SLOTS GENERATION & MANAGEMENT
// -------------------------------------------------------------
router.get('/sevas/:id/slots', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date, startDate, endDate } = req.query;

    const filter: any = { sevaId: id };
    if (date) filter.date = date;
    if (startDate && endDate) {
      filter.date = { $gte: startDate, $lte: endDate };
    }

    const slots = await SevaSlot.find(filter).sort({ date: 1, startTime: 1 }).lean();
    sendSuccess(res, slots.map((s: any) => ({ ...s, id: s._id.toString() })));
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.post('/sevas/:id/slots/generate', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { days = 14, startTime = '06:00', endTime = '07:00', capacity = 50 } = req.body;

    const seva = await Seva.findById(id);
    if (!seva) {
      sendError(res, 'NOT_FOUND', 'Seva not found', 404);
      return;
    }

    const slotsToCreate: any[] = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay();

      if (seva.availableDays.includes(dayOfWeek)) {
        const existing = await SevaSlot.findOne({ sevaId: seva._id, date: dateStr, startTime });
        if (!existing) {
          slotsToCreate.push({
            sevaId: seva._id,
            date: dateStr,
            startTime,
            endTime,
            capacity: seva.capacity || capacity,
            bookedCount: 0,
            status: 'AVAILABLE',
          });
        }
      }
    }

    if (slotsToCreate.length > 0) {
      await SevaSlot.insertMany(slotsToCreate);
    }

    await logAction(req.user!.userId, 'GENERATE_SLOTS', 'SEVA_SLOT', id, { count: slotsToCreate.length, days });
    sendSuccess(res, { created: slotsToCreate.length, message: `Successfully generated ${slotsToCreate.length} slots` });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 4. BOOKINGS MANAGEMENT
// -------------------------------------------------------------
router.get('/bookings', async (req: Request, res: Response) => {
  try {
    const { status, date, search, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));

    const filter: any = {};
    if (status) filter.bookingStatus = status;
    if (date) filter.bookingDate = date;
    if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      filter.$or = [
        { bookingId: searchRegex },
        { devoteeName: searchRegex },
        { devoteePhone: searchRegex },
        { devoteeEmail: searchRegex },
      ];
    }

    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .populate('sevaId', 'name slug')
      .populate('slotId', 'startTime endTime')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = bookings.map((b: any) => ({
      id: b._id.toString(),
      _id: b._id.toString(),
      bookingId: b.bookingId,
      booking_id: b.bookingId,
      sevaName: b.sevaId?.name || 'Seva',
      seva_name: b.sevaId?.name || 'Seva',
      devoteeName: b.devoteeName,
      devotee_name: b.devoteeName,
      devoteePhone: b.devoteePhone,
      devotee_phone: b.devoteePhone,
      devoteeEmail: b.devoteeEmail,
      devotee_email: b.devoteeEmail,
      numDevotees: b.devotees?.length || 1,
      num_devotees: b.devotees?.length || 1,
      date: b.bookingDate,
      bookingDate: b.bookingDate,
      startTime: b.slotId?.startTime,
      start_time: b.slotId?.startTime,
      totalAmount: b.totalAmount,
      total_amount: b.totalAmount,
      status: b.bookingStatus,
      bookingStatus: b.bookingStatus,
      paymentStatus: b.paymentStatus,
      payment_status: b.paymentStatus,
      checkInStatus: b.checkInStatus,
      check_in_status: b.checkInStatus,
      qrToken: b.qrToken,
      qr_token: b.qrToken,
      createdAt: b.createdAt,
      created_at: b.createdAt,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.patch('/bookings/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { bookingStatus, checkInStatus, paymentStatus } = req.body;

    const update: any = {};
    if (bookingStatus) update.bookingStatus = bookingStatus;
    if (checkInStatus) update.checkInStatus = checkInStatus;
    if (paymentStatus) update.paymentStatus = paymentStatus;

    let booking = await Booking.findByIdAndUpdate(id, update, { new: true });
    if (!booking) {
      booking = await Booking.findOneAndUpdate({ bookingId: id }, update, { new: true });
    }

    if (!booking) {
      sendError(res, 'NOT_FOUND', 'Booking not found', 404);
      return;
    }

    await logAction(req.user!.userId, 'UPDATE_STATUS', 'BOOKING', booking._id.toString(), update);
    sendSuccess(res, { ...booking.toObject(), id: booking._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 5. SCHEDULE & OVERRIDES
// -------------------------------------------------------------
router.get('/schedules', async (_req: Request, res: Response) => {
  try {
    const schedules = await Schedule.find().sort({ dayOfWeek: 1, startTime: 1 }).lean();
    sendSuccess(res, schedules.map((s: any) => ({ ...s, id: s._id.toString() })));
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.post('/schedules', async (req: Request, res: Response) => {
  try {
    const schedule = await Schedule.create(req.body);
    await logAction(req.user!.userId, 'CREATE', 'SCHEDULE', schedule._id.toString());
    sendSuccess(res, { ...schedule.toObject(), id: schedule._id.toString() }, 201);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.put('/schedules/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const schedule = await Schedule.findByIdAndUpdate(id, req.body, { new: true });
    if (!schedule) {
      sendError(res, 'NOT_FOUND', 'Schedule not found', 404);
      return;
    }
    await logAction(req.user!.userId, 'UPDATE', 'SCHEDULE', id);
    sendSuccess(res, { ...schedule.toObject(), id: schedule._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.delete('/schedules/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await Schedule.findByIdAndDelete(id);
    await logAction(req.user!.userId, 'DELETE', 'SCHEDULE', id);
    sendSuccess(res, { message: 'Schedule deleted' });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 6. FESTIVALS CRUD
// -------------------------------------------------------------
router.get('/festivals', async (_req: Request, res: Response) => {
  try {
    const festivals = await Festival.find().sort({ startDate: 1 }).lean();
    sendSuccess(res, festivals.map((f: any) => ({ ...f, id: f._id.toString() })));
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.post('/festivals', async (req: Request, res: Response) => {
  try {
    const festival = await Festival.create(req.body);
    await logAction(req.user!.userId, 'CREATE', 'FESTIVAL', festival._id.toString());
    sendSuccess(res, { ...festival.toObject(), id: festival._id.toString() }, 201);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.put('/festivals/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const festival = await Festival.findByIdAndUpdate(id, req.body, { new: true });
    if (!festival) {
      sendError(res, 'NOT_FOUND', 'Festival not found', 404);
      return;
    }
    await logAction(req.user!.userId, 'UPDATE', 'FESTIVAL', id);
    sendSuccess(res, { ...festival.toObject(), id: festival._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.delete('/festivals/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await Festival.findByIdAndDelete(id);
    await logAction(req.user!.userId, 'DELETE', 'FESTIVAL', id);
    sendSuccess(res, { message: 'Festival deleted' });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 7. ANNOUNCEMENTS CRUD
// -------------------------------------------------------------
router.get('/announcements', async (_req: Request, res: Response) => {
  try {
    const list = await Announcement.find().sort({ createdAt: -1 }).lean();
    sendSuccess(res, list.map((a: any) => ({ ...a, id: a._id.toString() })));
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.post('/announcements', async (req: Request, res: Response) => {
  try {
    const item = await Announcement.create(req.body);
    await logAction(req.user!.userId, 'CREATE', 'ANNOUNCEMENT', item._id.toString());
    sendSuccess(res, { ...item.toObject(), id: item._id.toString() }, 201);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.put('/announcements/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const item = await Announcement.findByIdAndUpdate(id, req.body, { new: true });
    if (!item) {
      sendError(res, 'NOT_FOUND', 'Announcement not found', 404);
      return;
    }
    await logAction(req.user!.userId, 'UPDATE', 'ANNOUNCEMENT', id);
    sendSuccess(res, { ...item.toObject(), id: item._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.delete('/announcements/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await Announcement.findByIdAndDelete(id);
    await logAction(req.user!.userId, 'DELETE', 'ANNOUNCEMENT', id);
    sendSuccess(res, { message: 'Announcement deleted' });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 8. CONTACT MESSAGES
// -------------------------------------------------------------
router.get('/messages', async (_req: Request, res: Response) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    sendSuccess(res, messages.map((m: any) => ({ ...m, id: m._id.toString() })));
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.patch('/messages/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const msg = await ContactMessage.findByIdAndUpdate(id, { status }, { new: true });
    if (!msg) {
      sendError(res, 'NOT_FOUND', 'Message not found', 404);
      return;
    }
    sendSuccess(res, { ...msg.toObject(), id: msg._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 9. DONATIONS MANAGEMENT
// -------------------------------------------------------------
router.get('/donations', async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));

    const total = await Donation.countDocuments();
    const donations = await Donation.find()
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formatted = donations.map((d: any) => ({
      id: d._id.toString(),
      receiptNumber: d.receiptNumber,
      donorName: d.donorName,
      donorPhone: d.donorPhone,
      donorEmail: d.donorEmail,
      amount: d.amount,
      categoryName: d.categoryId?.name || 'General Donation',
      paymentStatus: d.paymentStatus,
      createdAt: d.createdAt,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 10. TEMPLE SETTINGS
// -------------------------------------------------------------
router.get('/settings', async (_req: Request, res: Response) => {
  try {
    let settings: any = await TempleSettings.findOne().lean();
    if (!settings) {
      const created = await TempleSettings.create({
        templeName: 'Sri Venkateswara Swamy Temple',
        locationName: 'Yamnampet',
        isVerified: false,
      });
      settings = created.toObject();
    }
    sendSuccess(res, { ...settings, id: settings._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.put('/settings', async (req: Request, res: Response) => {
  try {
    const settings: any = await TempleSettings.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    await logAction(req.user!.userId, 'UPDATE_SETTINGS', 'TEMPLE_SETTINGS');
    sendSuccess(res, { ...settings.toObject(), id: settings._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 11. AUDIT LOGS
// -------------------------------------------------------------
router.get('/audit-logs', async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 50));

    const total = await AuditLog.countDocuments();
    const logs = await AuditLog.find()
      .populate('adminId', 'name email role')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    sendPaginated(
      res,
      logs.map((l: any) => ({
        id: l._id.toString(),
        adminName: l.adminId?.name || 'Admin',
        adminEmail: l.adminId?.email || '',
        action: l.action,
        targetType: l.targetType,
        targetId: l.targetId,
        metadata: l.metadata,
        createdAt: l.createdAt,
      })),
      pageNum,
      limitNum,
      total
    );
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 12. USERS MANAGEMENT
// -------------------------------------------------------------
router.get('/users', async (req: Request, res: Response) => {
  try {
    const { page = '1', limit = '20', role } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));

    const filter: any = {};
    if (role) filter.role = role;

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    sendPaginated(
      res,
      users.map((u: any) => ({ ...u, id: u._id.toString() })),
      pageNum,
      limitNum,
      total
    );
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

router.patch('/users/:id/role', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-passwordHash');
    if (!user) {
      sendError(res, 'NOT_FOUND', 'User not found', 404);
      return;
    }

    await logAction(req.user!.userId, 'UPDATE_ROLE', 'USER', id, { newRole: role });
    sendSuccess(res, { ...user.toObject(), id: user._id.toString() });
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 13. CSV EXPORT FOR BOOKINGS
// -------------------------------------------------------------
router.get('/reports/bookings-csv', async (_req: Request, res: Response) => {
  try {
    const bookings = await Booking.find()
      .populate('sevaId', 'name')
      .populate('slotId', 'startTime endTime')
      .sort({ bookingDate: -1 })
      .lean();

    const headers = ['Booking ID', 'Receipt No', 'Seva', 'Date', 'Time', 'Devotee Name', 'Phone', 'Email', 'Devotees', 'Amount (INR)', 'Booking Status', 'Payment Status', 'Payment ID'];
    const rows = bookings.map((b: any) => [
      b.bookingId,
      b.receiptNumber || '',
      `"${(b.sevaId?.name || '').replace(/"/g, '""')}"`,
      b.bookingDate,
      `"${b.slotId?.startTime || ''} - ${b.slotId?.endTime || ''}"`,
      `"${(b.devoteeName || '').replace(/"/g, '""')}"`,
      b.devoteePhone,
      b.devoteeEmail || '',
      b.devotees?.length || 1,
      b.totalAmount,
      b.bookingStatus,
      b.paymentStatus,
      b.razorpayPaymentId || '',
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=bookings-${new Date().toISOString().split('T')[0]}.csv`);
    res.status(200).send(csv);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 14. PAYMENTS MANAGEMENT
// -------------------------------------------------------------
router.get('/payments', async (req: Request, res: Response) => {
  try {
    const { status, search, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));

    const filter: any = {};
    if (status) filter.status = status;
    if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      filter.$or = [
        { razorpayOrderId: searchRegex },
        { razorpayPaymentId: searchRegex },
      ];
    }

    const total = await Payment.countDocuments(filter);
    const payments = await Payment.find(filter)
      .populate('bookingId', 'bookingId devoteeName devoteePhone')
      .populate('donationId', 'receiptNumber donorName donorPhone')
      .populate('userId', 'name email')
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
      signatureVerified: p.signatureVerified,
      webhookVerified: p.webhookVerified,
      bookingId: (p.bookingId as any)?.bookingId || '',
      devoteeName: (p.bookingId as any)?.devoteeName || (p.donationId as any)?.donorName || (p.userId as any)?.name || 'Devotee',
      donorName: (p.donationId as any)?.donorName || '',
      donationReceipt: (p.donationId as any)?.receiptNumber || '',
      createdAt: p.createdAt,
    }));

    sendPaginated(res, formatted, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// -------------------------------------------------------------
// 15. CSV EXPORT FOR PAYMENTS & DONATIONS
// -------------------------------------------------------------
router.get('/reports/payments-csv', async (_req: Request, res: Response) => {
  try {
    const payments = await Payment.find()
      .populate('bookingId', 'bookingId devoteeName')
      .populate('donationId', 'receiptNumber donorName')
      .sort({ createdAt: -1 })
      .lean();

    const headers = ['Payment ID', 'Razorpay Order ID', 'Razorpay Payment ID', 'Amount (INR)', 'Currency', 'Status', 'Refund Status', 'Type', 'Reference ID', 'Payer Name', 'Date'];
    const rows = payments.map((p: any) => [
      p._id.toString(),
      p.razorpayOrderId,
      p.razorpayPaymentId || '',
      p.amount,
      p.currency,
      p.status,
      p.refundStatus,
      p.bookingId ? 'Seva Booking' : p.donationId ? 'Donation' : 'Other',
      (p.bookingId as any)?.bookingId || (p.donationId as any)?.receiptNumber || '',
      `"${((p.bookingId as any)?.devoteeName || (p.donationId as any)?.donorName || 'Devotee').replace(/"/g, '""')}"`,
      p.createdAt ? new Date(p.createdAt).toISOString() : '',
    ]);

    const csv = [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=payments-${new Date().toISOString().split('T')[0]}.csv`);
    res.status(200).send(csv);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;