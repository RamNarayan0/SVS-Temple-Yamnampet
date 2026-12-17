// ============================================================
// Sri Venkateswara Swamy Temple, Yamnampet - Type Definitions
// ============================================================

// ---- Enums ----

export enum UserRole {
  USER = 'USER',
  SUPER_ADMIN = 'SUPER_ADMIN',
  TEMPLE_ADMIN = 'TEMPLE_ADMIN',
  BOOKING_MANAGER = 'BOOKING_MANAGER',
  CONTENT_EDITOR = 'CONTENT_EDITOR',
  FINANCE_VIEWER = 'FINANCE_VIEWER',
  GALLERY_MANAGER = 'GALLERY_MANAGER',
  STAFF_VERIFIER = 'STAFF_VERIFIER',
}

export enum BookingStatus {
  HELD = 'HELD',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  EXPIRED = 'EXPIRED',
  NO_SHOW = 'NO_SHOW',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  AUTHORIZED = 'AUTHORIZED',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

export enum SlotStatus {
  AVAILABLE = 'AVAILABLE',
  LIMITED = 'LIMITED',
  FULL = 'FULL',
  CLOSED = 'CLOSED',
}

export enum SevaCategory {
  DAILY = 'DAILY',
  SPECIAL = 'SPECIAL',
  FESTIVAL = 'FESTIVAL',
}

export enum ContentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum AnnouncementPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum FestivalStatus {
  UPCOMING = 'UPCOMING',
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ContactMessageStatus {
  NEW = 'NEW',
  READ = 'READ',
  REPLIED = 'REPLIED',
  ARCHIVED = 'ARCHIVED',
}

export enum DayOfWeek {
  SUNDAY = 0,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
}

// ---- Interfaces ----

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  role: UserRole;
  city?: string;
  created_at: string;
  updated_at: string;
}

export interface Seva {
  id: string;
  slug: string;
  name: string;
  name_te?: string;
  description: string;
  description_te?: string;
  category: SevaCategory;
  image_url?: string;
  price: number;
  duration_minutes: number;
  max_devotees: number;
  available_days: string; // JSON array of day numbers
  booking_enabled: number; // 0 or 1
  is_featured: number;
  display_order: number;
  status: ContentStatus;
  instructions?: string;
  instructions_te?: string;
  reporting_time?: string;
  reporting_location?: string;
  dress_code?: string;
  items_included?: string;
  cancellation_policy?: string;
  created_at: string;
  updated_at: string;
}

export interface SevaSlot {
  id: string;
  seva_id: string;
  date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  booked_count: number;
  status: SlotStatus;
  created_at: string;
}

export interface Booking {
  id: string;
  booking_id: string;
  user_id: string;
  seva_id: string;
  slot_id: string;
  date: string;
  num_devotees: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  total_amount: number;
  qr_token: string;
  notes?: string;
  devotee_name: string;
  devotee_phone: string;
  devotee_email?: string;
  created_at: string;
  updated_at: string;
}

export interface BookingParticipant {
  id: string;
  booking_id: string;
  name: string;
  age?: number;
  gender?: string;
}

export interface Payment {
  id: string;
  booking_id?: string;
  donation_id?: string;
  amount: number;
  status: PaymentStatus;
  provider?: string;
  provider_ref?: string;
  created_at: string;
}

export interface Donation {
  id: string;
  user_id?: string;
  category_id: string;
  amount: number;
  donor_name: string;
  donor_email?: string;
  donor_phone: string;
  message?: string;
  status: PaymentStatus;
  payment_id?: string;
  receipt_number?: string;
  created_at: string;
}

export interface DonationCategory {
  id: string;
  name: string;
  name_te?: string;
  description?: string;
  description_te?: string;
  is_active: number;
  display_order: number;
  created_at: string;
}

export interface Festival {
  id: string;
  slug: string;
  name: string;
  name_te?: string;
  description: string;
  description_te?: string;
  image_url?: string;
  start_date: string;
  end_date: string;
  status: FestivalStatus;
  created_at: string;
  updated_at: string;
}

export interface FestivalScheduleEntry {
  id: string;
  festival_id: string;
  date: string;
  time: string;
  event_name: string;
  event_name_te?: string;
  description?: string;
}

export interface Announcement {
  id: string;
  title: string;
  title_te?: string;
  content: string;
  content_te?: string;
  category: string;
  priority: AnnouncementPriority;
  is_pinned: number;
  is_emergency: number;
  start_date: string;
  end_date?: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface GalleryAlbum {
  id: string;
  name: string;
  name_te?: string;
  description?: string;
  cover_image?: string;
  display_order: number;
  created_at: string;
}

export interface GalleryImage {
  id: string;
  album_id: string;
  url: string;
  thumbnail_url?: string;
  caption?: string;
  caption_te?: string;
  alt_text: string;
  display_order: number;
  created_at: string;
}

export interface FAQ {
  id: string;
  question: string;
  question_te?: string;
  answer: string;
  answer_te?: string;
  category: string;
  display_order: number;
  is_active: number;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email?: string;
  phone: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  created_at: string;
}

export interface Schedule {
  id: string;
  day_of_week: number;
  event_name: string;
  event_name_te?: string;
  start_time: string;
  end_time?: string;
  display_order: number;
  is_active: number;
}

export interface ScheduleOverride {
  id: string;
  date: string;
  event_name: string;
  event_name_te?: string;
  start_time: string;
  end_time?: string;
  display_order: number;
  is_active: number;
  reason?: string;
}

export interface TempleSetting {
  key: string;
  value: string;
  updated_at: string;
}

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  title_te?: string;
  content: string;
  content_te?: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id?: string;
  metadata?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  is_read: number;
  created_at: string;
}

// ---- API Types ----

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface BookingCreateRequest {
  seva_id: string;
  slot_id: string;
  date: string;
  num_devotees: number;
  devotee_name: string;
  devotee_phone: string;
  devotee_email?: string;
  notes?: string;
  participants?: Array<{ name: string; age?: number; gender?: string }>;
}

export interface DonationCreateRequest {
  category_id: string;
  amount: number;
  donor_name: string;
  donor_email?: string;
  donor_phone: string;
  message?: string;
}