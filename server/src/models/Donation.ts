import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDonation extends Document {
  donorId?: Types.ObjectId;
  categoryId: Types.ObjectId;
  amount: number; // in Rupees
  amountPaise: number; // in Paise
  currency: string;
  donorName: string;
  donorPhone: string;
  donorEmail?: string;
  panNumber?: string;
  address?: string;
  message?: string;
  paymentId?: Types.ObjectId;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
  receiptNumber: string;
  createdAt: Date;
  updatedAt: Date;
}

const donationSchema = new Schema<IDonation>(
  {
    donorId: { type: Schema.Types.ObjectId, ref: 'User' },
    categoryId: { type: Schema.Types.ObjectId, ref: 'DonationCategory', required: true },
    amount: { type: Number, required: true, min: 1 },
    amountPaise: { type: Number, required: true, min: 100 },
    currency: { type: String, default: 'INR' },
    donorName: { type: String, required: true, trim: true },
    donorPhone: { type: String, required: true, trim: true },
    donorEmail: { type: String, trim: true },
    panNumber: { type: String, trim: true, uppercase: true },
    address: { type: String, trim: true },
    message: { type: String },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment' },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String, index: true },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'CANCELLED'],
      default: 'PENDING',
    },
    receiptNumber: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

donationSchema.index({ categoryId: 1 });
donationSchema.index({ donorId: 1 });
donationSchema.index({ paymentStatus: 1, createdAt: -1 });

export default mongoose.model<IDonation>('Donation', donationSchema);
