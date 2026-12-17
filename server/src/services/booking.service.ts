import mongoose from 'mongoose';
import { config } from '../config/env.js';
import SevaSlot from '../models/SevaSlot.js';
import Booking from '../models/Booking.js';
import Seva from '../models/Seva.js';
import { generateBookingId, generateQrToken } from '../utils/booking-id.js';
import { generateQrCode } from '../utils/qr.js';
import { createBookingPaymentOrder } from './payment.service.js';

interface CreateBookingInput {
  sevaId: string;
  slotId: string;
  date: string;
  numDevotees: number;
  devoteeName: string;
  devoteePhone: string;
  devoteeEmail?: string;
  gothram?: string;
  notes?: string;
  devotees?: { name: string; age?: number; gender?: string; gothram?: string; nakshatram?: string }[];
  userId?: string;
}

/**
 * Creates a booking with atomic slot reservation & historical snapshot.
 * Preserves seva name, price, timings, and instructions in immutable snapshot fields.
 */
export async function createBooking(input: CreateBookingInput) {
  try {
    // 1. Verify seva exists, is published, and is bookable
    const seva = await Seva.findOne({ _id: input.sevaId, isPublished: true }).lean();

    if (!seva) {
      throw { status: 404, code: 'SEVA_NOT_FOUND', message: 'Seva not found or not published' };
    }

    if (seva.paymentMode === 'DISABLED' || !seva.isBookable) {
      throw { status: 400, code: 'BOOKING_DISABLED', message: 'Booking is currently disabled for this Seva' };
    }

    // 2. ATOMIC capacity reservation with capacity guard
    const slotFilter: any = {
      _id: input.slotId,
      sevaId: input.sevaId,
      date: input.date,
      status: { $ne: 'CLOSED' },
      $expr: { $lte: [{ $add: ['$bookedCount', input.numDevotees] }, '$capacity'] },
    };

    const updatedSlot = await SevaSlot.findOneAndUpdate(
      slotFilter,
      { $inc: { bookedCount: input.numDevotees } },
      { new: true }
    );

    if (!updatedSlot) {
      throw { status: 409, code: 'SLOT_FULL', message: 'This slot has insufficient capacity or is no longer available' };
    }

    // Update status based on booked count
    const newBooked = updatedSlot.bookedCount;
    const cap = updatedSlot.capacity;
    let newStatus = 'AVAILABLE';
    if (newBooked >= cap) newStatus = 'FULL';
    else if (newBooked >= cap * 0.8) newStatus = 'LIMITED';

    await SevaSlot.updateOne({ _id: input.slotId }, { status: newStatus });

    // 3. Determine payment requirement
    const isFree = seva.paymentMode === 'FREE' || seva.price === 0;
    const totalAmount = isFree ? 0 : seva.price * input.numDevotees;
    const totalAmountPaise = Math.round(totalAmount * 100);

    const bookingId = generateBookingId();
    const qrToken = generateQrToken();
    const holdDurationMinutes = config.booking.holdDurationMinutes;
    const holdExpiresAt = isFree ? undefined : new Date(Date.now() + holdDurationMinutes * 60 * 1000);

    let receiptNumber: string | undefined;
    if (isFree) {
      const year = new Date().getFullYear();
      const count = await Booking.countDocuments({ bookingStatus: 'CONFIRMED' });
      receiptNumber = `SVYT-RCPT-${year}-${String(count + 1).padStart(6, '0')}`;
    }

    // 4. Create booking record with IMMUTABLE HISTORICAL SNAPSHOTS
    const bookingDoc = {
      bookingId,
      userId: input.userId || undefined,
      sevaId: input.sevaId,
      slotId: input.slotId,
      bookingDate: input.date,

      // Historical Snapshots
      sevaNameSnapshot: seva.name,
      sevaTeluguNameSnapshot: seva.teluguName,
      sevaCategorySnapshot: seva.category,
      priceSnapshot: seva.price,
      startTimeSnapshot: updatedSlot.startTime,
      endTimeSnapshot: updatedSlot.endTime,
      instructionsSnapshot: seva.instructions || 'Please arrive 15 minutes before the scheduled time. Traditional attire recommended.',
      reportingLocationSnapshot: seva.reportingLocation || 'Temple Entrance Gate.',

      devotees: input.devotees || [{ name: input.devoteeName, gothram: input.gothram }],
      totalAmount,
      totalAmountPaise,
      paymentStatus: isFree ? 'PAID' : 'PENDING',
      bookingStatus: isFree ? 'CONFIRMED' : 'PENDING_PAYMENT',
      checkInStatus: 'NOT_CHECKED_IN',
      qrToken,
      devoteeName: input.devoteeName,
      devoteePhone: input.devoteePhone,
      devoteeEmail: input.devoteeEmail,
      gothram: input.gothram,
      notes: input.notes,
      holdExpiresAt,
      receiptNumber,
    };

    const booking = await Booking.create(bookingDoc);

    // 5. Response handling for Free vs Paid
    if (isFree) {
      const qrCodeDataUrl = await generateQrCode(qrToken);
      return {
        isPaymentRequired: false,
        booking: {
          id: booking._id.toString(),
          bookingId,
          receiptNumber,
          sevaName: seva.name,
          date: input.date,
          startTime: updatedSlot.startTime,
          endTime: updatedSlot.endTime,
          numDevotees: input.numDevotees,
          totalAmount: 0,
          status: 'CONFIRMED',
          paymentStatus: 'PAID',
          devoteeName: input.devoteeName,
          devoteePhone: input.devoteePhone,
          devoteeEmail: input.devoteeEmail,
          qrToken,
          qrCode: qrCodeDataUrl,
          instructions: booking.instructionsSnapshot,
          reportingTime: seva.reportingTime,
          reportingLocation: booking.reportingLocationSnapshot,
        },
      };
    } else {
      // Create Razorpay Order
      const paymentOrder = await createBookingPaymentOrder(booking._id.toString(), input.userId);
      return {
        isPaymentRequired: true,
        bookingId,
        paymentOrder,
        holdExpiresAt,
        amount: totalAmount,
        currency: 'INR',
        message: 'Slot temporarily reserved. Please complete payment within 10 minutes.',
      };
    }
  } catch (error: any) {
    throw error;
  }
}

/**
 * Cancel booking and atomically release slot capacity with reason recording
 */
export async function cancelBooking(bookingId: string, userId: string, userRole: string, reason?: string) {
  const booking = await Booking.findOne({ bookingId });
  if (!booking) throw { status: 404, code: 'NOT_FOUND', message: 'Booking not found' };

  if (booking.userId?.toString() !== userId && userRole === 'USER') {
    throw { status: 403, code: 'FORBIDDEN', message: 'You can only cancel your own bookings' };
  }
  if (booking.bookingStatus === 'CANCELLED') throw { status: 400, code: 'ALREADY_CANCELLED', message: 'Booking is already cancelled' };
  if (booking.bookingStatus === 'COMPLETED') throw { status: 400, code: 'ALREADY_COMPLETED', message: 'Cannot cancel a completed booking' };

  booking.bookingStatus = 'CANCELLED';
  booking.checkInStatus = 'CANCELLED';
  booking.cancelledAt = new Date();
  booking.cancellationReason = reason || 'Cancelled by devotee';
  await booking.save();

  const numDevotees = booking.devotees?.length || 1;
  const slot = await SevaSlot.findByIdAndUpdate(
    booking.slotId,
    { $inc: { bookedCount: -numDevotees } },
    { new: true }
  );

  if (slot) {
    const newStatus = slot.bookedCount >= slot.capacity ? 'FULL' : slot.bookedCount >= slot.capacity * 0.8 ? 'LIMITED' : 'AVAILABLE';
    slot.status = newStatus;
    await slot.save();
  }

  return { message: 'Booking cancelled successfully', bookingId, cancelledAt: booking.cancelledAt };
}

/**
 * Periodic task: Expire payment holds that passed their expiration timestamp.
 */
export async function expireHolds() {
  const now = new Date();
  const expiredBookings = await Booking.find({
    bookingStatus: 'PENDING_PAYMENT',
    paymentStatus: 'PENDING',
    holdExpiresAt: { $lt: now },
  });

  let expiredCount = 0;

  for (const booking of expiredBookings) {
    try {
      booking.bookingStatus = 'EXPIRED';
      booking.paymentStatus = 'FAILED';
      await booking.save();

      const numDevotees = booking.devotees?.length || 1;
      const slot = await SevaSlot.findByIdAndUpdate(
        booking.slotId,
        { $inc: { bookedCount: -numDevotees } },
        { new: true }
      );

      if (slot) {
        const newStatus = slot.bookedCount >= slot.capacity ? 'FULL' : slot.bookedCount >= slot.capacity * 0.8 ? 'LIMITED' : 'AVAILABLE';
        slot.status = newStatus;
        await slot.save();
      }

      expiredCount++;
    } catch (err) {
      console.error('Failed to expire hold for booking:', booking.bookingId, err);
    }
  }

  return expiredCount;
}
