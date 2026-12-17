import mongoose, { Schema, Document, Types } from 'mongoose';

export type ImageSourceType = 'OFFICIAL_INSTAGRAM' | 'OFFICIAL_TEMPLE' | 'TEMPLE_ADMIN_UPLOAD' | 'LICENSED_THIRD_PARTY' | 'APPROVED_ILLUSTRATION' | 'PLACEHOLDER';
export type LicenseStatus = 'VERIFIED' | 'PENDING' | 'NOT_REQUIRED' | 'UNKNOWN';
export type ImageCategory = 'TEMPLE' | 'DEITY' | 'DAILY_POOJA' | 'ARCHANA' | 'SEVAS' | 'FESTIVALS' | 'DECORATIONS' | 'DEVOTEES' | 'TEMPLE_EVENTS' | 'SPECIAL_OCCASIONS' | 'HISTORICAL';
export type MediaContext = 'HERO' | 'ARCHANA' | 'SUPRABHATHAM' | 'EKANTHA' | 'ABHISHEKAM' | 'KALYANOTSAVAM' | 'FESTIVAL' | 'GALLERY' | 'DONATION' | 'VISIT' | 'GENERAL';

export interface IGalleryImage extends Document {
  albumId?: Types.ObjectId;
  imageUrl: string;
  thumbnailUrl?: string;
  fallbackImageUrl?: string;
  sourceUrl?: string;
  caption?: string;
  captionTe?: string;
  altText: string;
  category: ImageCategory;
  context: MediaContext;
  sourceType: ImageSourceType;
  licenseStatus: LicenseStatus;
  isApproved: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const galleryImageSchema = new Schema<IGalleryImage>({
  albumId: { type: Schema.Types.ObjectId, ref: 'GalleryAlbum' },
  imageUrl: { type: String, default: '' },
  thumbnailUrl: { type: String, default: '' },
  fallbackImageUrl: { type: String },
  sourceUrl: { type: String, default: 'https://www.instagram.com/sriranganadhaswamytemple/' },
  caption: { type: String },
  captionTe: { type: String },
  altText: { type: String, default: 'Sri Ranganatha Swamy Temple' },
  category: {
    type: String,
    enum: ['TEMPLE', 'DEITY', 'DAILY_POOJA', 'ARCHANA', 'SEVAS', 'FESTIVALS', 'DECORATIONS', 'DEVOTEES', 'TEMPLE_EVENTS', 'SPECIAL_OCCASIONS', 'HISTORICAL'],
    default: 'TEMPLE'
  },
  context: {
    type: String,
    enum: ['HERO', 'ARCHANA', 'SUPRABHATHAM', 'EKANTHA', 'ABHISHEKAM', 'KALYANOTSAVAM', 'FESTIVAL', 'GALLERY', 'DONATION', 'VISIT', 'GENERAL'],
    default: 'GALLERY'
  },
  sourceType: {
    type: String,
    enum: ['OFFICIAL_INSTAGRAM', 'OFFICIAL_TEMPLE', 'TEMPLE_ADMIN_UPLOAD', 'LICENSED_THIRD_PARTY', 'APPROVED_ILLUSTRATION', 'PLACEHOLDER'],
    default: 'OFFICIAL_INSTAGRAM'
  },
  licenseStatus: {
    type: String,
    enum: ['VERIFIED', 'PENDING', 'NOT_REQUIRED', 'UNKNOWN'],
    default: 'NOT_REQUIRED'
  },
  isApproved: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

galleryImageSchema.index({ isApproved: 1, isPublished: 1, category: 1, displayOrder: 1 });
galleryImageSchema.index({ context: 1, isApproved: 1 });
galleryImageSchema.index({ albumId: 1 });

export default mongoose.model<IGalleryImage>('GalleryImage', galleryImageSchema);

