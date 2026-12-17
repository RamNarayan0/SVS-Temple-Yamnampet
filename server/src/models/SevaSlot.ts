import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISevaSlot extends Document {
  sevaId: Types.ObjectId;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const sevaSlotSchema = new Schema<ISevaSlot>({
  sevaId: { type: Schema.Types.ObjectId, ref: 'Seva', required: true },
  date: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  capacity: { type: Number, required: true, min: 1 },
  bookedCount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['AVAILABLE', 'LIMITED', 'FULL', 'CLOSED'], default: 'AVAILABLE' },
}, { timestamps: true });

sevaSlotSchema.index({ sevaId: 1, date: 1 });
sevaSlotSchema.index({ date: 1, status: 1 });

export default mongoose.model<ISevaSlot>('SevaSlot', sevaSlotSchema);
