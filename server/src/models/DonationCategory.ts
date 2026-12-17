import mongoose, { Schema, Document } from 'mongoose';

export interface IDonationCategory extends Document {
  name: string;
  nameTe?: string;
  description?: string;
  descriptionTe?: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
}

const donationCategorySchema = new Schema<IDonationCategory>({
  name: { type: String, required: true, trim: true },
  nameTe: { type: String, trim: true },
  description: { type: String },
  descriptionTe: { type: String },
  isActive: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model<IDonationCategory>('DonationCategory', donationCategorySchema);
