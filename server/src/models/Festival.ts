import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IFestivalScheduleEntry {
  date: string;
  time: string;
  eventName: string;
  eventNameTe?: string;
  description?: string;
}

export interface IFestival extends Document {
  name: string;
  teluguName?: string;
  slug: string;
  description: string;
  descriptionTe?: string;
  bannerImage?: string;
  startDate: string;
  endDate: string;
  schedule: IFestivalScheduleEntry[];
  relatedSevas: Types.ObjectId[];
  status: string;
  isPublished: boolean;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const festivalSchema = new Schema<IFestival>({
  name: { type: String, required: true, trim: true },
  teluguName: { type: String, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, default: '' },
  descriptionTe: { type: String },
  bannerImage: { type: String },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  schedule: [{
    date: { type: String, required: true },
    time: { type: String, required: true },
    eventName: { type: String, required: true },
    eventNameTe: { type: String },
    description: { type: String },
  }],
  relatedSevas: [{ type: Schema.Types.ObjectId, ref: 'Seva' }],
  status: { type: String, enum: ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'], default: 'UPCOMING' },
  isPublished: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

festivalSchema.index({ startDate: 1, endDate: 1 });

export default mongoose.model<IFestival>('Festival', festivalSchema);
