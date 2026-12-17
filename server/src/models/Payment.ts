import mongoose, { Schema, Document, Types } from 'mongoose';

export type PaymentStatusType =
  | 'CREATED'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | 'CANCELLED'
  | 'UNKNOWN';

export type RefundStatusType =
  | 'NOT_REQUESTED'
  | 'PENDING'
  | 'PROCESSED'
  | 'FAILED'
  | 'PARTIAL';

export interface IPayment extends Document {
  bookingId?: Types.ObjectId;
  donationId?: Types.ObjectId;
  userId?: Types.ObjectId;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number; // in Rupees
  amountPaise: number; // in Paise (e.g. 10000 for ₹100)
  currency: string;
  status: PaymentStatusType;
  signatureVerified: boolean;
  webhookVerified: boolean;
  refundStatus: RefundStatusType;
  refundId?: string;
  refundAmount?: number;
  failureReason?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    donationId: { type: Schema.Types.ObjectId, ref: 'Donation' },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    razorpayOrderId: { type: String, required: true, index: true },
    razorpayPaymentId: { type: String, index: true },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true, min: 0 },
    amountPaise: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', uppercase: true },
    status: {
      type: String,
      enum: [
        'CREATED',
        'PENDING',
        'AUTHORIZED',
        'CAPTURED',
        'FAILED',
        'REFUNDED',
        'PARTIALLY_REFUNDED',
        'CANCELLED',
        'UNKNOWN',
      ],
      default: 'CREATED',
      index: true,
    },
    signatureVerified: { type: Boolean, default: false },
    webhookVerified: { type: Boolean, default: false },
    refundStatus: {
      type: String,
      enum: ['NOT_REQUESTED', 'PENDING', 'PROCESSED', 'FAILED', 'PARTIAL'],
      default: 'NOT_REQUESTED',
    },
    refundId: { type: String },
    refundAmount: { type: Number, min: 0 },
    failureReason: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

paymentSchema.index({ razorpayOrderId: 1 }, { unique: true });
paymentSchema.index({ razorpayPaymentId: 1 });
paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ donationId: 1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ createdAt: -1 });

export default mongoose.model<IPayment>('Payment', paymentSchema);
