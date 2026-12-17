import mongoose, { Schema, Document } from 'mongoose';

export interface IGalleryAlbum extends Document {
  name: string;
  nameTe?: string;
  slug: string;
  description?: string;
  coverImage?: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt: Date;
}

const galleryAlbumSchema = new Schema<IGalleryAlbum>({
  name: { type: String, required: true, trim: true },
  nameTe: { type: String, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String },
  coverImage: { type: String },
  isPublished: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model<IGalleryAlbum>('GalleryAlbum', galleryAlbumSchema);
