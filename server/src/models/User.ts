import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash?: string;
  googleId?: string;
  avatarUrl?: string;
  authProvider: 'LOCAL' | 'GOOGLE';
  role: string;
  city?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true,
    validate: { validator: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), message: 'Invalid email' }
  },
  phone: { type: String, trim: true },
  passwordHash: { type: String },
  googleId: { type: String, sparse: true, index: true },
  avatarUrl: { type: String },
  authProvider: { type: String, enum: ['LOCAL', 'GOOGLE'], default: 'LOCAL' },
  role: { type: String, required: true, enum: ['USER', 'TEMPLE_ADMIN', 'BOOKING_MANAGER', 'CONTENT_EDITOR', 'FINANCE_VIEWER', 'GALLERY_MANAGER', 'STAFF_VERIFIER', 'SUPER_ADMIN'], default: 'USER' },
  city: { type: String, trim: true },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model<IUser>('User', userSchema);
