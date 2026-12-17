import mongoose, { Schema, Document } from 'mongoose';

export interface ITempleSettings extends Document {
  templeName: string;
  templeNameTe?: string;
  locationName: string;
  locationNameTe?: string;
  phone: string;
  email: string;
  address: string;
  latitude?: number;
  longitude?: number;
  openingTime: string;
  closingTime: string;
  socialLinks?: { facebook?: string; instagram?: string; youtube?: string; twitter?: string };
  isVerified: boolean;
  updatedAt: Date;
}

const templeSettingsSchema = new Schema<ITempleSettings>({
  templeName: { type: String, required: true, default: 'Sri Ranganatha Swamy Temple' },
  templeNameTe: { type: String, default: 'శ్రీ రంగనాథ స్వామి దేవాలయం' },
  locationName: { type: String, required: true, default: 'Divya Kshetram' },
  locationNameTe: { type: String, default: 'దివ్య క్షేత్రం' },
  phone: { type: String, default: '+91 98765 43210' },
  email: { type: String, default: 'contact@sriranganadhaswamytemple.org' },
  address: { type: String, default: 'Sri Ranganatha Swamy Temple Sanctum & Complex' },
  latitude: { type: Number },
  longitude: { type: Number },
  openingTime: { type: String, default: '05:00' },
  closingTime: { type: String, default: '21:00' },
  socialLinks: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: 'https://www.instagram.com/sriranganadhaswamytemple/' },
    youtube: { type: String, default: '' },
    twitter: { type: String, default: '' },
  },
  isVerified: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model<ITempleSettings>('TempleSettings', templeSettingsSchema);
