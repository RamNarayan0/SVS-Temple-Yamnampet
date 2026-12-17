import mongoose, { Schema, Document } from 'mongoose';

export interface IFAQ extends Document {
  question: string;
  questionTe?: string;
  answer: string;
  answerTe?: string;
  category: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
}

const faqSchema = new Schema<IFAQ>({
  question: { type: String, required: true },
  questionTe: { type: String },
  answer: { type: String, required: true },
  answerTe: { type: String },
  category: { type: String, enum: ['GENERAL', 'BOOKING', 'DARSHAN', 'VISIT', 'DONATION'], default: 'GENERAL' },
  displayOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model<IFAQ>('FAQ', faqSchema);
