import mongoose, { Schema, Document, Types } from 'mongoose';

export type BookingStatusType =
  | 'HOLD'
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type PaymentStatusType = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export type CheckInStatusType = 'NOT_CHECKED_IN' | 'CHECKED_IN' | 'NO_SHOW' | 'CANCELLED';

export interface IDevotee {
  name: string;
  age?: number;
  gender?: string;
  gothram?: string;
  nakshatram?: string;
}

export interface IBooking extends Document {
  bookingId: string;
  userId?: Types.ObjectId;
  sevaId: Types.ObjectId;
  slotId: Types.ObjectId;
  bookingDate: string;
  
  // Historical Snapshots (Preserves original details even if Seva is edited later)
  sevaNameSnapshot: string;
  sevaTeluguNameSnapshot?: string;
  sevaCategorySnapshot?: string;
  priceSnapshot: number;
  startTimeSnapshot: string;
  endTimeSnapshot: string;
  instructionsSnapshot?: string;
  reportingLocationSnapshot?: string;

  devotees: IDevotee[];
  totalAmount: number; // in Rupees
  totalAmountPaise: number; // in Paise
  paymentId?: Types.ObjectId;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentStatus: PaymentStatusType;
  bookingStatus: BookingStatusType;
  checkInStatus: CheckInStatusType;
  
  qrToken: string;
  devoteeName: string;
  devoteePhone: string;
  devoteeEmail?: string;
  gothram?: string;
  notes?: string;
  
  receiptNumber?: string;
  holdExpiresAt?: Date;
  
  // Lifecycle Timestamps & Details
  cancelledAt?: Date;
  cancellationReason?: string;
  checkedInAt?: Date;
  completedAt?: Date;
  refundDetails?: {
    refundId?: string;
    amount?: number;
    processedAt?: Date;
    reason?: string;
  };

  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sevaId: { type: Schema.Types.ObjectId, ref: 'Seva', required: true, index: true },
    slotId: { type: Schema.Types.ObjectId, ref: 'SevaSlot', required: true, index: true },
    bookingDate: { type: String, required: true, index: true },

    // Historical Snapshots
    sevaNameSnapshot: { type: String, required: true },
    sevaTeluguNameSnapshot: { type: String },
    sevaCategorySnapshot: { type: String },
    priceSnapshot: { type: Number, required: true, min: 0 },
    startTimeSnapshot: { type: String, required: true },
    endTimeSnapshot: { type: String, required: true },
    instructionsSnapshot: { type: String },
    reportingLocationSnapshot: { type: String },

    devotees: [
      {
        name: { type: String, required: true },
        age: { type: Number },
        gender: { type: String },
        gothram: { type: String },
        nakshatram: { type: String },
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 },
    totalAmountPaise: { type: Number, required: true, min: 0 },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String, index: true },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
      index: true,
    },
    bookingStatus: {
      type: String,
      enum: [
        'HOLD',
        'PENDING_PAYMENT',
        'CONFIRMED',
        'COMPLETED',
        'CANCELLED',
        'EXPIRED',
        'REFUND_PENDING',
        'REFUNDED',
        'PARTIALLY_REFUNDED',
      ],
      default: 'PENDING_PAYMENT',
      index: true,
    },
    checkInStatus: {
      type: String,
      enum: ['NOT_CHECKED_IN', 'CHECKED_IN', 'NO_SHOW', 'CANCELLED'],
      default: 'NOT_CHECKED_IN',
      index: true,
    },
    qrToken: { type: String, required: true, unique: true, index: true },
    devoteeName: { type: String, required: true, trim: true },
    devoteePhone: { type: String, required: true, trim: true },
    devoteeEmail: { type: String, trim: true },
    gothram: { type: String, trim: true },
    notes: { type: String },
    receiptNumber: { type: String, index: true },
    holdExpiresAt: { type: Date, index: true },

    cancelledAt: { type: Date },
    cancellationReason: { type: String },
    checkedInAt: { type: Date },
    completedAt: { type: Date },
    refundDetails: {
      refundId: { type: String },
      amount: { type: Number },
      processedAt: { type: Date },
      reason: { type: String },
    },
  },
  { timestamps: true }
);

// Compound indexes for high performance querying
bookingSchema.index({ userId: 1, bookingStatus: 1, bookingDate: -1 });
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ bookingDate: 1, bookingStatus: 1 });
bookingSchema.index({ bookingId: 1, userId: 1 });

export default mongoose.model<IBooking>('Booking', bookingSchema);
