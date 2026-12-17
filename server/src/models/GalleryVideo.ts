import mongoose, { Schema, Document, Types } from 'mongoose';

export type VideoSourceType = 'OFFICIAL_INSTAGRAM' | 'TEMPLE_ADMIN_UPLOAD' | 'OFFICIAL_TEMPLE' | 'LICENSED_MEDIA';
export type VideoCategory = 'TEMPLE' | 'DAILY_POOJA' | 'FESTIVALS' | 'SEVAS' | 'TEMPLE_EVENTS' | 'DECORATIONS' | 'SPECIAL_OCCASIONS' | 'GENERAL';

export interface IGalleryVideo extends Document {
  title: string;
  titleTe?: string;
  caption?: string;
  captionTe?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  sourceUrl?: string;
  category: VideoCategory;
  sourceType: VideoSourceType;
  duration?: number;
  isApproved: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const galleryVideoSchema = new Schema<IGalleryVideo>(
  {
    title: { type: String, required: true },
    titleTe: { type: String },
    caption: { type: String },
    captionTe: { type: String },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String },
    sourceUrl: { type: String, default: 'https://www.instagram.com/sriranganadhaswamytemple/' },
    category: {
      type: String,
      enum: ['TEMPLE', 'DAILY_POOJA', 'FESTIVALS', 'SEVAS', 'TEMPLE_EVENTS', 'DECORATIONS', 'SPECIAL_OCCASIONS', 'GENERAL'],
      default: 'GENERAL',
    },
    sourceType: {
      type: String,
      enum: ['OFFICIAL_INSTAGRAM', 'TEMPLE_ADMIN_UPLOAD', 'OFFICIAL_TEMPLE', 'LICENSED_MEDIA'],
      default: 'OFFICIAL_INSTAGRAM',
    },
    duration: { type: Number, default: 60 },
    isApproved: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

galleryVideoSchema.index({ isApproved: 1, isPublished: 1, category: 1, displayOrder: 1 });

export default mongoose.model<IGalleryVideo>('GalleryVideo', galleryVideoSchema);
