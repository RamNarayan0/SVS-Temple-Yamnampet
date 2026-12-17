import mongoose, { Schema, Document } from 'mongoose';

export interface ISchedule extends Document {
  title: string;
  titleTe?: string;
  type: string;
  dayOfWeek?: number;
  date?: string;
  startTime: string;
  endTime?: string;
  description?: string;
  isActive: boolean;
  displayOrder: number;
  reason?: string;
  createdAt: Date;
}

const scheduleSchema = new Schema<ISchedule>({
  title: { type: String, required: true, trim: true },
  titleTe: { type: String, trim: true },
  type: { type: String, enum: ['NORMAL', 'SPECIAL', 'FESTIVAL', 'TEMPORARY_OVERRIDE'], default: 'NORMAL' },
  dayOfWeek: { type: Number, min: 0, max: 6 },
  date: { type: String },
  startTime: { type: String, required: true },
  endTime: { type: String },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
  reason: { type: String },
}, { timestamps: true });

scheduleSchema.index({ dayOfWeek: 1, isActive: 1 });
scheduleSchema.index({ date: 1, type: 1 });

export default mongoose.model<ISchedule>('Schedule', scheduleSchema);
