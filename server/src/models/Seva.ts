import mongoose, { Schema, Document } from 'mongoose';

export type SevaPaymentMode = 'FREE' | 'PAID' | 'DONATION' | 'DISABLED';

export interface ISeva extends Document {
  name: string;
  teluguName?: string;
  slug: string;
  description: string;
  descriptionTe?: string;
  image?: string;
  category: string;
  paymentMode: SevaPaymentMode;
  duration: number;
  price: number;
  capacity: number;
  availableDays: number[];
  reportingTime?: string;
  reportingLocation?: string;
  instructions?: string;
  instructionsTe?: string;
  dressCode?: string;
  itemsIncluded?: string;
  cancellationPolicy?: string;
  isBookable: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  isVerified: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const sevaSchema = new Schema<ISeva>(
  {
    name: { type: String, required: true, trim: true },
    teluguName: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    descriptionTe: { type: String },
    image: { type: String },
    category: {
      type: String,
      required: true,
      enum: ['DAILY_SEVA', 'SPECIAL_SEVA', 'FESTIVAL_SEVA', 'DAILY', 'SPECIAL', 'FESTIVAL'],
      default: 'DAILY_SEVA',
    },
    paymentMode: {
      type: String,
      enum: ['FREE', 'PAID', 'DONATION', 'DISABLED'],
      default: 'PAID',
    },
    duration: { type: Number, default: 30, min: 5 },
    price: { type: Number, default: 0, min: 0 },
    capacity: { type: Number, default: 50, min: 1 },
    availableDays: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
    reportingTime: { type: String },
    reportingLocation: { type: String },
    instructions: { type: String },
    instructionsTe: { type: String },
    dressCode: { type: String },
    itemsIncluded: { type: String },
    cancellationPolicy: { type: String },
    isBookable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

sevaSchema.index({ isPublished: 1 });
sevaSchema.index({ category: 1, isPublished: 1 });
sevaSchema.index({ isFeatured: 1, isPublished: 1 });
sevaSchema.index({ paymentMode: 1 });

export default mongoose.model<ISeva>('Seva', sevaSchema);
