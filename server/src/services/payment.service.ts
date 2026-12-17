import crypto from 'crypto';
import Razorpay from 'razorpay';
import { config } from '../config/env.js';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import Donation from '../models/Donation.js';
import SevaSlot from '../models/SevaSlot.js';
import { generateQrCode } from '../utils/qr.js';

let razorpayClient: Razorpay | null = null;

function getRazorpayClient(): Razorpay {
  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
  return razorpayClient;
}

/**
 * Creates a Razorpay Order for a Seva / Darshan Booking.
 * Amount is strictly calculated on the server and converted to integer paise.
 */
export async function createBookingPaymentOrder(bookingId: string, userId?: string) {
  const booking = await Booking.findById(bookingId).populate('sevaId');
  if (!booking) {
    throw { status: 404, code: 'NOT_FOUND', message: 'Booking not found' };
  }

  if (booking.bookingStatus === 'CONFIRMED' && booking.paymentStatus === 'PAID') {
    throw { status: 400, code: 'ALREADY_PAID', message: 'Booking is already paid and confirmed' };
  }

  // Calculate amount in paise
  const amountRupees = booking.totalAmount;
  const amountPaise = Math.round(amountRupees * 100);

  if (amountPaise <= 0) {
    throw { status: 400, code: 'INVALID_AMOUNT', message: 'Amount must be greater than zero for online payment' };
  }

  let razorpayOrderId: string;

  if (config.razorpay.isConfigured) {
    const client = getRazorpayClient();
    const order = await client.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: booking.bookingId,
      notes: {
        bookingId: booking.bookingId,
        devoteeName: booking.devoteeName,
        sevaName: (booking.sevaId as any)?.name || 'Seva',
        date: booking.bookingDate,
      },
    });
    razorpayOrderId = order.id;
  } else {
    // Development / Test mode mock order ID
    razorpayOrderId = `order_test_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  }

  // Create Payment record
  const payment = await Payment.create({
    bookingId: booking._id,
    userId: userId || booking.userId,
    razorpayOrderId,
    amount: amountRupees,
    amountPaise,
    currency: 'INR',
    status: 'CREATED',
    signatureVerified: false,
    webhookVerified: false,
    refundStatus: 'NOT_REQUESTED',
  });

  // Link payment to booking
  booking.paymentId = payment._id as any;
  booking.razorpayOrderId = razorpayOrderId;
  booking.bookingStatus = 'PENDING_PAYMENT';
  await booking.save();

  return {
    keyId: config.razorpay.keyId,
    isTestMode: !config.razorpay.isConfigured,
    orderId: razorpayOrderId,
    amount: amountPaise,
    currency: 'INR',
    bookingId: booking.bookingId,
    paymentId: payment._id.toString(),
    devoteeName: booking.devoteeName,
    devoteeEmail: booking.devoteeEmail,
    devoteePhone: booking.devoteePhone,
  };
}

/**
 * Creates a Razorpay Order for a Donation.
 */
export async function createDonationPaymentOrder(donationId: string, userId?: string) {
  const donation = await Donation.findById(donationId).populate('categoryId');
  if (!donation) {
    throw { status: 404, code: 'NOT_FOUND', message: 'Donation record not found' };
  }

  const amountRupees = donation.amount;
  const amountPaise = Math.round(amountRupees * 100);

  let razorpayOrderId: string;

  if (config.razorpay.isConfigured) {
    const client = getRazorpayClient();
    const order = await client.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: donation.receiptNumber,
      notes: {
        receiptNumber: donation.receiptNumber,
        donorName: donation.donorName,
        category: (donation.categoryId as any)?.name || 'Donation',
      },
    });
    razorpayOrderId = order.id;
  } else {
    razorpayOrderId = `order_don_test_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  }

  const payment = await Payment.create({
    donationId: donation._id,
    userId: userId || donation.donorId,
    razorpayOrderId,
    amount: amountRupees,
    amountPaise,
    currency: 'INR',
    status: 'CREATED',
    signatureVerified: false,
    webhookVerified: false,
    refundStatus: 'NOT_REQUESTED',
  });

  donation.paymentId = payment._id as any;
  donation.razorpayOrderId = razorpayOrderId;
  donation.paymentStatus = 'PENDING';
  await donation.save();

  return {
    keyId: config.razorpay.keyId,
    isTestMode: !config.razorpay.isConfigured,
    orderId: razorpayOrderId,
    amount: amountPaise,
    currency: 'INR',
    receiptNumber: donation.receiptNumber,
    donorName: donation.donorName,
    donorEmail: donation.donorEmail,
    donorPhone: donation.donorPhone,
  };
}

/**
 * Verifies Razorpay Signature for Booking Payment (HMAC SHA256).
 */
export async function verifyBookingPaymentSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
  bookingId?: string;
}) {
  const { orderId, paymentId, signature, bookingId } = input;

  // Verify HMAC SHA256 signature
  let isSignatureValid = false;

  if (config.razorpay.isConfigured) {
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    isSignatureValid = expectedSignature === signature;
  } else {
    // In local dev test mode without real secrets, validate signature format
    isSignatureValid = Boolean(orderId && paymentId && signature);
  }

  if (!isSignatureValid) {
    throw { status: 400, code: 'INVALID_SIGNATURE', message: 'Razorpay payment signature verification failed' };
  }

  // Find payment record
  let payment = await Payment.findOne({ razorpayOrderId: orderId });
  if (!payment && bookingId) {
    payment = await Payment.findOne({ bookingId });
  }

  if (!payment) {
    throw { status: 404, code: 'PAYMENT_NOT_FOUND', message: 'Payment record not found for order' };
  }

  // Update payment status
  payment.razorpayPaymentId = paymentId;
  payment.razorpaySignature = signature;
  payment.status = 'CAPTURED';
  payment.signatureVerified = true;
  await payment.save();

  // Confirm booking
  const booking = await Booking.findById(payment.bookingId).populate('sevaId').populate('slotId');
  if (!booking) {
    throw { status: 404, code: 'BOOKING_NOT_FOUND', message: 'Associated booking not found' };
  }

  booking.paymentStatus = 'PAID';
  booking.bookingStatus = 'CONFIRMED';
  booking.razorpayPaymentId = paymentId;

  if (!booking.receiptNumber) {
    const year = new Date().getFullYear();
    const count = await Booking.countDocuments({ bookingStatus: 'CONFIRMED' });
    booking.receiptNumber = `SVYT-RCPT-${year}-${String(count + 1).padStart(6, '0')}`;
  }

  await booking.save();

  // Generate QR pass
  const qrCodeDataUrl = await generateQrCode(booking.qrToken);

  return {
    verified: true,
    bookingId: booking.bookingId,
    receiptNumber: booking.receiptNumber,
    paymentId,
    orderId,
    amount: booking.totalAmount,
    status: 'CONFIRMED',
    paymentStatus: 'PAID',
    sevaName: (booking.sevaId as any)?.name || 'Seva',
    date: booking.bookingDate,
    startTime: (booking.slotId as any)?.startTime,
    endTime: (booking.slotId as any)?.endTime,
    devoteeName: booking.devoteeName,
    qrCode: qrCodeDataUrl,
  };
}

/**
 * Verifies Razorpay Signature for Donation.
 */
export async function verifyDonationPaymentSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  const { orderId, paymentId, signature } = input;

  let isSignatureValid = false;
  if (config.razorpay.isConfigured) {
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    isSignatureValid = expectedSignature === signature;
  } else {
    isSignatureValid = Boolean(orderId && paymentId && signature);
  }

  if (!isSignatureValid) {
    throw { status: 400, code: 'INVALID_SIGNATURE', message: 'Donation signature verification failed' };
  }

  const payment = await Payment.findOne({ razorpayOrderId: orderId });
  if (!payment) {
    throw { status: 404, code: 'PAYMENT_NOT_FOUND', message: 'Payment record not found for order' };
  }

  payment.razorpayPaymentId = paymentId;
  payment.razorpaySignature = signature;
  payment.status = 'CAPTURED';
  payment.signatureVerified = true;
  await payment.save();

  const donation = await Donation.findById(payment.donationId).populate('categoryId');
  if (!donation) {
    throw { status: 404, code: 'DONATION_NOT_FOUND', message: 'Associated donation record not found' };
  }

  donation.paymentStatus = 'PAID';
  donation.razorpayPaymentId = paymentId;
  await donation.save();

  return {
    verified: true,
    receiptNumber: donation.receiptNumber,
    amount: donation.amount,
    donorName: donation.donorName,
    categoryName: (donation.categoryId as any)?.name || 'General Donation',
    date: donation.createdAt,
    status: 'PAID',
    paymentId,
  };
}

/**
 * Handles Webhook Events from Razorpay with signature verification.
 */
export async function processRazorpayWebhook(rawBody: string, webhookSignature: string) {
  if (config.razorpay.isConfigured) {
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== webhookSignature) {
      throw { status: 400, code: 'INVALID_WEBHOOK_SIGNATURE', message: 'Invalid webhook signature' };
    }
  }

  const event = JSON.parse(rawBody);
  const eventType = event.event;
  const payload = event.payload;

  switch (eventType) {
    case 'payment.captured':
    case 'order.paid': {
      const paymentEntity = payload.payment?.entity;
      const orderId = paymentEntity?.order_id || payload.order?.entity?.id;
      const paymentId = paymentEntity?.id;

      if (orderId) {
        const payment = await Payment.findOne({ razorpayOrderId: orderId });
        if (payment) {
          payment.status = 'CAPTURED';
          payment.webhookVerified = true;
          if (paymentId) payment.razorpayPaymentId = paymentId;
          await payment.save();

          // If linked to a booking that is still PENDING_PAYMENT or HOLD, confirm it
          if (payment.bookingId) {
            const booking = await Booking.findById(payment.bookingId);
            if (booking && booking.bookingStatus !== 'CONFIRMED') {
              booking.bookingStatus = 'CONFIRMED';
              booking.paymentStatus = 'PAID';
              if (paymentId) booking.razorpayPaymentId = paymentId;
              if (!booking.receiptNumber) {
                const year = new Date().getFullYear();
                const count = await Booking.countDocuments({ bookingStatus: 'CONFIRMED' });
                booking.receiptNumber = `SVYT-RCPT-${year}-${String(count + 1).padStart(6, '0')}`;
              }
              await booking.save();
            }
          }

          // If linked to a donation
          if (payment.donationId) {
            await Donation.findByIdAndUpdate(payment.donationId, {
              paymentStatus: 'PAID',
              razorpayPaymentId: paymentId,
            });
          }
        }
      }
      break;
    }

    case 'payment.failed': {
      const paymentEntity = payload.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const failureReason = paymentEntity?.error_description || 'Payment failed';

      if (orderId) {
        const payment = await Payment.findOne({ razorpayOrderId: orderId });
        if (payment) {
          payment.status = 'FAILED';
          payment.failureReason = failureReason;
          await payment.save();

          if (payment.bookingId) {
            const booking = await Booking.findById(payment.bookingId);
            if (booking && booking.bookingStatus !== 'CONFIRMED') {
              booking.bookingStatus = 'EXPIRED';
              booking.paymentStatus = 'FAILED';
              await booking.save();

              // Release slot capacity atomically
              const numDevotees = booking.devotees?.length || 1;
              await SevaSlot.findByIdAndUpdate(booking.slotId, {
                $inc: { bookedCount: -numDevotees },
              });
            }
          }
        }
      }
      break;
    }

    case 'refund.processed': {
      const refundEntity = payload.refund?.entity;
      const paymentId = refundEntity?.payment_id;
      const refundId = refundEntity?.id;

      if (paymentId) {
        const payment = await Payment.findOne({ razorpayPaymentId: paymentId });
        if (payment) {
          payment.status = 'REFUNDED';
          payment.refundStatus = 'PROCESSED';
          payment.refundId = refundId;
          await payment.save();

          if (payment.bookingId) {
            await Booking.findByIdAndUpdate(payment.bookingId, {
              bookingStatus: 'REFUNDED',
              paymentStatus: 'REFUNDED',
            });
          }
        }
      }
      break;
    }
  }

  return { received: true, event: eventType };
}

/**
 * Initiates Razorpay Refund by Administrator.
 */
export async function processRefund(paymentIdStr: string, reason?: string, amountRupees?: number) {
  const payment = await Payment.findById(paymentIdStr);
  if (!payment) {
    throw { status: 404, code: 'NOT_FOUND', message: 'Payment record not found' };
  }

  if (payment.status !== 'CAPTURED') {
    throw { status: 400, code: 'INVALID_STATE', message: 'Only captured payments can be refunded' };
  }

  if (!payment.razorpayPaymentId) {
    throw { status: 400, code: 'MISSING_PAYMENT_ID', message: 'Razorpay payment ID is missing' };
  }

  let refundId: string;
  const refundAmountPaise = amountRupees ? Math.round(amountRupees * 100) : payment.amountPaise;

  if (config.razorpay.isConfigured) {
    const client = getRazorpayClient();
    const refund = await client.payments.refund(payment.razorpayPaymentId, {
      amount: refundAmountPaise,
      notes: { reason: reason || 'Administrative cancellation' },
    });
    refundId = refund.id;
  } else {
    refundId = `rfd_test_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  }

  payment.status = 'REFUNDED';
  payment.refundStatus = 'PROCESSED';
  payment.refundId = refundId;
  payment.refundAmount = amountRupees || payment.amount;
  payment.failureReason = reason;
  await payment.save();

  if (payment.bookingId) {
    const booking = await Booking.findById(payment.bookingId);
    if (booking) {
      booking.bookingStatus = 'REFUNDED';
      booking.paymentStatus = 'REFUNDED';
      await booking.save();

      // Release slot capacity
      const numDevotees = booking.devotees?.length || 1;
      await SevaSlot.findByIdAndUpdate(booking.slotId, {
        $inc: { bookedCount: -numDevotees },
      });
    }
  }

  return {
    success: true,
    refundId,
    amount: payment.refundAmount,
    status: 'REFUNDED',
  };
}
