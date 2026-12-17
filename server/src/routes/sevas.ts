import { Router, Request, Response } from 'express';
import mongoose from 'express';
import Seva from '../models/Seva.js';
import SevaSlot from '../models/SevaSlot.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';

const router = Router();

// GET /api/sevas
router.post('/filter', async (req: Request, res: Response) => {
  // alternative query support
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const { category, featured, search, page = '1', limit = '20' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));

    const filter: any = { isPublished: true };

    if (category) {
      const catStr = String(category).toUpperCase();
      if (catStr === 'DAILY') {
        filter.category = { $in: ['DAILY', 'DAILY_SEVA'] };
      } else if (catStr === 'SPECIAL') {
        filter.category = { $in: ['SPECIAL', 'SPECIAL_SEVA'] };
      } else if (catStr === 'FESTIVAL') {
        filter.category = { $in: ['FESTIVAL', 'FESTIVAL_SEVA'] };
      } else {
        filter.category = category;
      }
    }

    if (featured === 'true' || featured === '1') {
      filter.isFeatured = true;
    }

    if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      filter.$or = [
        { name: searchRegex },
        { teluguName: searchRegex },
        { description: searchRegex },
      ];
    }

    const total = await Seva.countDocuments(filter);
    const sevas = await Seva.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const formattedSevas = sevas.map((s: any) => ({
      id: s._id.toString(),
      _id: s._id.toString(),
      slug: s.slug,
      name: s.name,
      teluguName: s.teluguName,
      name_te: s.teluguName,
      description: s.description,
      description_te: s.descriptionTe,
      category: s.category,
      image_url: s.image,
      image: s.image,
      price: s.price,
      duration: s.duration,
      duration_minutes: s.duration,
      capacity: s.capacity,
      max_devotees: s.capacity,
      available_days: JSON.stringify(s.availableDays || [0, 1, 2, 3, 4, 5, 6]),
      availableDays: s.availableDays,
      booking_enabled: s.isBookable ? 1 : 0,
      isBookable: s.isBookable,
      is_featured: s.isFeatured ? 1 : 0,
      isFeatured: s.isFeatured,
      isPublished: s.isPublished,
      isVerified: s.isVerified,
      display_order: s.displayOrder,
      instructions: s.instructions,
      instructions_te: s.instructionsTe,
      reporting_time: s.reportingTime,
      reporting_location: s.reportingLocation,
      dress_code: s.dressCode,
      items_included: s.itemsIncluded,
      cancellation_policy: s.cancellationPolicy,
      created_at: s.createdAt,
      updated_at: s.updatedAt,
    }));

    sendPaginated(res, formattedSevas, pageNum, limitNum, total);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/sevas/:slugOrId
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    let seva = await Seva.findOne({ slug, isPublished: true }).lean();

    if (!seva && slug.match(/^[0-9a-fA-F]{24}$/)) {
      seva = await Seva.findOne({ _id: slug, isPublished: true }).lean();
    }

    if (!seva) {
      sendError(res, 'NOT_FOUND', 'Seva not found', 404);
      return;
    }

    const formatted = {
      id: (seva as any)._id.toString(),
      _id: (seva as any)._id.toString(),
      slug: seva.slug,
      name: seva.name,
      teluguName: seva.teluguName,
      name_te: seva.teluguName,
      description: seva.description,
      description_te: seva.descriptionTe,
      category: seva.category,
      image_url: seva.image,
      image: seva.image,
      price: seva.price,
      duration: seva.duration,
      duration_minutes: seva.duration,
      capacity: seva.capacity,
      max_devotees: seva.capacity,
      available_days: JSON.stringify(seva.availableDays || [0, 1, 2, 3, 4, 5, 6]),
      availableDays: seva.availableDays,
      booking_enabled: seva.isBookable ? 1 : 0,
      isBookable: seva.isBookable,
      is_featured: seva.isFeatured ? 1 : 0,
      isFeatured: seva.isFeatured,
      isPublished: seva.isPublished,
      isVerified: seva.isVerified,
      display_order: seva.displayOrder,
      instructions: seva.instructions,
      instructions_te: seva.instructionsTe,
      reporting_time: seva.reportingTime,
      reporting_location: seva.reportingLocation,
      dress_code: seva.dressCode,
      items_included: seva.itemsIncluded,
      cancellation_policy: seva.cancellationPolicy,
      created_at: (seva as any).createdAt,
      updated_at: (seva as any).updatedAt,
    };

    sendSuccess(res, formatted);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/sevas/:id/availability
router.get('/:id/availability', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { month, year } = req.query;

    let seva = await Seva.findById(id).lean();
    if (!seva) {
      seva = await Seva.findOne({ slug: id }).lean();
    }
    if (!seva) {
      sendError(res, 'NOT_FOUND', 'Seva not found', 404);
      return;
    }

    const sevaId = (seva as any)._id;
    let filter: any = { sevaId, status: { $ne: 'CLOSED' } };

    if (month && year) {
      const padMonth = String(month).padStart(2, '0');
      const datePrefix = `${year}-${padMonth}`;
      filter.date = new RegExp(`^${datePrefix}`);
    }

    const slots = await SevaSlot.find(filter).lean();
    const availabilityMap: Record<string, { available: number; total: number; status: string }> = {};

    for (const slot of slots) {
      if (!availabilityMap[slot.date]) {
        availabilityMap[slot.date] = { available: 0, total: 0, status: 'AVAILABLE' };
      }
      const remaining = Math.max(0, slot.capacity - slot.bookedCount);
      availabilityMap[slot.date].available += remaining;
      availabilityMap[slot.date].total += slot.capacity;
    }

    for (const date of Object.keys(availabilityMap)) {
      const { available, total } = availabilityMap[date];
      if (available === 0) availabilityMap[date].status = 'FULL';
      else if (available < total * 0.2) availabilityMap[date].status = 'LIMITED';
      else availabilityMap[date].status = 'AVAILABLE';
    }

    sendSuccess(res, availabilityMap);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

// GET /api/sevas/:id/slots
router.get('/:id/slots', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (!date) {
      sendError(res, 'VALIDATION_ERROR', 'Date query parameter is required (YYYY-MM-DD)', 400);
      return;
    }

    let seva = await Seva.findById(id).lean();
    if (!seva) {
      seva = await Seva.findOne({ slug: id }).lean();
    }
    if (!seva) {
      sendError(res, 'NOT_FOUND', 'Seva not found', 404);
      return;
    }

    const sevaId = (seva as any)._id;
    let slots = await SevaSlot.find({ sevaId, date: date as string })
      .sort({ startTime: 1 })
      .lean();

    // Auto-create default slot on demand for valid today/future dates matching availableDays
    const dateStr = String(date);
    const parsedDate = new Date(`${dateStr}T00:00:00`);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (
      slots.length === 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(dateStr) &&
      !isNaN(parsedDate.getTime()) &&
      parsedDate >= todayStart
    ) {
      const dayOfWeek = parsedDate.getDay();
      const allowedDays: number[] = Array.isArray((seva as any).availableDays)
        ? (seva as any).availableDays
        : [0, 1, 2, 3, 4, 5, 6];
      if (allowedDays.includes(dayOfWeek)) {
        const durationMin = (seva as any).duration || 45;
        let startHours = 8;
        let startMins = 0;
        const repMatch = String((seva as any).reportingTime || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
        if (repMatch) {
          startHours = parseInt(repMatch[1], 10);
          startMins = parseInt(repMatch[2], 10);
          const mer = (repMatch[3] || '').toUpperCase();
          if (mer === 'PM' && startHours < 12) startHours += 12;
          if (mer === 'AM' && startHours === 12) startHours = 0;
        }
        const totalEndMins = startHours * 60 + startMins + durationMin;
        const endHours = Math.floor(totalEndMins / 60) % 24;
        const endMins = totalEndMins % 60;
        const startTime = `${String(startHours).padStart(2, '0')}:${String(startMins).padStart(2, '0')}`;
        const endTime = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;
        const createdSlot = await SevaSlot.create({
          sevaId,
          date: dateStr,
          startTime,
          endTime,
          capacity: (seva as any).capacity || 30,
          bookedCount: 0,
          heldCount: 0,
          status: 'AVAILABLE',
        });
        slots = [createdSlot.toObject() as any];
      }
    }

    const formattedSlots = slots.map((s: any) => ({
      id: s._id.toString(),
      _id: s._id.toString(),
      seva_id: s.sevaId.toString(),
      date: s.date,
      start_time: s.startTime,
      end_time: s.endTime,
      startTime: s.startTime,
      endTime: s.endTime,
      capacity: s.capacity,
      booked_count: s.bookedCount,
      bookedCount: s.bookedCount,
      available_count: Math.max(0, s.capacity - s.bookedCount),
      status: s.status,
    }));

    sendSuccess(res, formattedSlots);
  } catch (error: any) {
    sendError(res, 'SERVER_ERROR', error.message, 500);
  }
});

export default router;