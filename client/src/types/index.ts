// ============================================================
// Sri Venkateswara Swamy Temple - Frontend Type Definitions
// ============================================================

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  city?: string;
  created_at?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface Seva {
  id: string;
  slug: string;
  name: string;
  name_te?: string;
  description: string;
  description_te?: string;
  category: 'DAILY' | 'SPECIAL' | 'FESTIVAL';
  image_url?: string;
  price: number;
  duration_minutes: number;
  max_devotees: number;
  available_days: string;
  booking_enabled: number;
  is_featured: number;
  display_order: number;
  status: string;
  instructions?: string;
  reporting_time?: string;
  reporting_location?: string;
  dress_code?: string;
  items_included?: string;
  cancellation_policy?: string;
}

export interface SevaSlot {
  id: string;
  seva_id: string;
  date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  booked_count: number;
  available: number;
  status: 'AVAILABLE' | 'LIMITED' | 'FULL' | 'CLOSED';
}

export interface DateAvailability {
  date: string;
  totalCapacity: number;
  booked: number;
  available: number;
  status: 'AVAILABLE' | 'LIMITED' | 'FULL' | 'CLOSED';
}

export interface Booking {
  id: string;
  booking_id: string;
  bookingId?: string;
  seva_id: string;
  slot_id: string;
  date: string;
  num_devotees: number;
  status: string;
  payment_status: string;
  total_amount: number;
  totalAmount?: number;
  qr_token: string;
  qrToken?: string;
  qrCode?: string;
  devotee_name: string;
  devoteeName?: string;
  devotee_phone: string;
  devotee_email?: string;
  notes?: string;
  seva_name?: string;
  sevaName?: string;
  start_time?: string;
  startTime?: string;
  end_time?: string;
  endTime?: string;
  instructions?: string;
  reportingTime?: string;
  reportingLocation?: string;
  created_at?: string;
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
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
  schedule?: FestivalScheduleEntry[];
}

export interface FestivalScheduleEntry {
  id: string;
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
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  is_pinned: number;
  is_emergency: number;
  start_date: string;
  end_date?: string;
}

export interface GalleryAlbum {
  id: string;
  name: string;
  name_te?: string;
  description?: string;
  cover_image?: string;
  imageCount?: number;
}

export interface GalleryImage {
  id: string;
  album_id: string;
  url: string;
  thumbnail_url?: string;
  caption?: string;
  alt_text: string;
}

export interface FAQ {
  id: string;
  question: string;
  question_te?: string;
  answer: string;
  answer_te?: string;
  category: string;
}

export interface DonationCategory {
  id: string;
  name: string;
  name_te?: string;
  description?: string;
}

export interface ScheduleEntry {
  id: string;
  event_name: string;
  event_name_te?: string;
  start_time: string;
  end_time?: string;
  display_order: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: { code: string; message: string };
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}