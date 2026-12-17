import mongoose, { Schema, Document } from 'mongoose';

export interface IMediaLog extends Document {
  assetId?: string;
  assetType: 'IMAGE' | 'AUDIO';
  url: string;
  failureType: string;
  context?: string;
  userAgent?: string;
  timestamp: Date;
}

const mediaLogSchema = new Schema<IMediaLog>({
  assetId: { type: String },
  assetType: { type: String, enum: ['IMAGE', 'AUDIO'], required: true },
  url: { type: String, required: true },
  failureType: { type: String, default: 'LOAD_ERROR' },
  context: { type: String },
  userAgent: { type: String },
  timestamp: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 }, // auto-expire after 30 days
});

mediaLogSchema.index({ timestamp: -1 });
mediaLogSchema.index({ failureType: 1 });

export default mongoose.model<IMediaLog>('MediaLog', mediaLogSchema);
