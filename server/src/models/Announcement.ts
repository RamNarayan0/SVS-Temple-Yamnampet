import mongoose, { Schema, Document } from 'mongoose';

export interface IAnnouncement extends Document {
  title: string;
  titleTe?: string;
  description: string;
  descriptionTe?: string;
  type: string;
  priority: string;
  startDate: string;
  endDate?: string;
  isPinned: boolean;
  isPublished: boolean;
  isEmergency: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const announcementSchema = new Schema<IAnnouncement>({
  title: { type: String, required: true, trim: true },
  titleTe: { type: String, trim: true },
  description: { type: String, required: true },
  descriptionTe: { type: String },
  type: { type: String, enum: ['GENERAL', 'BOOKING', 'FESTIVAL', 'MAINTENANCE', 'EMERGENCY'], default: 'GENERAL' },
  priority: { type: String, enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'], default: 'NORMAL' },
  startDate: { type: String, required: true },
  endDate: { type: String },
  isPinned: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: true },
  isEmergency: { type: Boolean, default: false },
}, { timestamps: true });

announcementSchema.index({ isPublished: 1 });
announcementSchema.index({ startDate: 1, endDate: 1 });

export default mongoose.model<IAnnouncement>('Announcement', announcementSchema);
