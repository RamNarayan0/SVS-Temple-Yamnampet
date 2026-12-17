import mongoose, { Schema, Document } from 'mongoose';

export interface IContentPage extends Document {
  slug: string;
  title: string;
  titleTe?: string;
  content: string;
  contentTe?: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

const contentPageSchema = new Schema<IContentPage>({
  slug: { type: String, required: true, unique: true, lowercase: true },
  title: { type: String, required: true },
  titleTe: { type: String },
  content: { type: String, default: '' },
  contentTe: { type: String },
  status: { type: String, enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'], default: 'DRAFT' },
}, { timestamps: true });

export default mongoose.model<IContentPage>('ContentPage', contentPageSchema);
