import mongoose, { Schema, Document, Types } from 'mongoose';

export type AudioSourceType = 'OFFICIAL_SPOTIFY_EMBED' | 'TEMPLE_RECORDING' | 'LICENSED_AUDIO' | 'PUBLIC_DOMAIN' | 'NO_AUDIO';
export type AudioLicenseStatus = 'VERIFIED' | 'PENDING' | 'NOT_REQUIRED' | 'UNKNOWN';

export interface IAudioTrack extends Document {
  audioUrl?: string;
  fallbackAudioUrl?: string;
  spotifyTrackId?: string;
  spotifyUrl?: string;
  artist?: string;
  title: string;
  titleTe?: string;
  description?: string;
  duration?: number;
  sourceType: AudioSourceType;
  licenseStatus: AudioLicenseStatus;
  isApproved: boolean;
  isPublished: boolean;
  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const audioTrackSchema = new Schema<IAudioTrack>({
  audioUrl: { type: String },
  fallbackAudioUrl: { type: String },
  spotifyTrackId: { type: String, default: '47feCOJj5ApIMSwJhIIEVD' },
  spotifyUrl: { type: String, default: 'https://open.spotify.com/track/47feCOJj5ApIMSwJhIIEVD' },
  artist: { type: String, default: 'S. J. Jananiy' },
  title: { type: String, required: true, default: 'Om Namo Venkateshaya Chanting' },
  titleTe: { type: String, default: 'ఓం నమో వేంకటేశాయ భక్తి స్తోత్రం' },
  description: { type: String, default: 'Sacred chanting by S. J. Jananiy dedicated to Lord Venkateswara' },
  duration: { type: Number, default: 215 },
  sourceType: {
    type: String,
    enum: ['OFFICIAL_SPOTIFY_EMBED', 'TEMPLE_RECORDING', 'LICENSED_AUDIO', 'PUBLIC_DOMAIN', 'NO_AUDIO'],
    default: 'OFFICIAL_SPOTIFY_EMBED'
  },
  licenseStatus: {
    type: String,
    enum: ['VERIFIED', 'PENDING', 'NOT_REQUIRED', 'UNKNOWN'],
    default: 'VERIFIED'
  },
  isApproved: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: true },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

audioTrackSchema.index({ isApproved: 1, isPublished: 1, displayOrder: 1 });

export default mongoose.model<IAudioTrack>('AudioTrack', audioTrackSchema);
