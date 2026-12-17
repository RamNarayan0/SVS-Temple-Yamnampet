const fs = require('fs');
const path = require('path');

const dirs = [
  'src/types',
  'src/config',
  'src/utils',
  'src/middleware',
  'src/routes',
  'uploads'
];

dirs.forEach(dir => fs.mkdirSync(path.join(__dirname, dir), { recursive: true }));

const files = {
  'src/types/index.ts': `
export enum UserRole { SUPER_ADMIN = 'SUPER_ADMIN', TEMPLE_ADMIN = 'TEMPLE_ADMIN', BOOKING_MANAGER = 'BOOKING_MANAGER', CONTENT_EDITOR = 'CONTENT_EDITOR', FINANCE_VIEWER = 'FINANCE_VIEWER', GALLERY_MANAGER = 'GALLERY_MANAGER', STAFF_VERIFIER = 'STAFF_VERIFIER', USER = 'USER' }
export enum BookingStatus { PENDING = 'PENDING', CONFIRMED = 'CONFIRMED', CANCELLED = 'CANCELLED', COMPLETED = 'COMPLETED' }
export enum PaymentStatus { PENDING = 'PENDING', SUCCESS = 'SUCCESS', FAILED = 'FAILED', REFUNDED = 'REFUNDED' }

export interface User { id: string; name: string; email: string; phone: string; password_hash: string; role: UserRole; city: string; created_at: string; updated_at: string; }
export interface Seva { id: string; slug: string; name: string; name_te: string; description: string; description_te: string; category: string; image_url: string; price: number; duration_minutes: number; max_devotees: number; available_days: string; booking_enabled: boolean; is_featured: boolean; display_order: number; status: string; created_at: string; updated_at: string; }
// Stubs for brevity in script, full types would go here...
export interface Booking { id: string; booking_id: string; user_id: string; seva_id: string; slot_id: string; date: string; num_devotees: number; status: BookingStatus; payment_status: PaymentStatus; total_amount: number; qr_token: string; notes: string; created_at: string; updated_at: string; }
`,
  'src/config/database.ts': `
import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(__dirname, '../../database.sqlite');
let db: Database.Database;

export const initDb = () => {
  db = new Database(dbPath, { verbose: console.log });
  db.pragma('journal_mode = WAL');
  
  db.exec(\`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, phone TEXT, password_hash TEXT, role TEXT, city TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sevas (
      id TEXT PRIMARY KEY, slug TEXT UNIQUE, name TEXT, name_te TEXT, description TEXT, description_te TEXT, category TEXT, image_url TEXT, price REAL, duration_minutes INTEGER, max_devotees INTEGER, available_days TEXT, booking_enabled BOOLEAN, is_featured BOOLEAN, display_order INTEGER, status TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY, booking_id TEXT UNIQUE, user_id TEXT, seva_id TEXT, slot_id TEXT, date TEXT, num_devotees INTEGER, status TEXT, payment_status TEXT, total_amount REAL, qr_token TEXT, notes TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(seva_id) REFERENCES sevas(id)
    );
    -- Full schema setup...
  \`);
  
  // Seed data
  const insertUser = db.prepare('INSERT OR IGNORE INTO users (id, name, email, phone, password_hash, role, city) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertUser.run('1', 'Admin', 'admin@temple.com', '1234567890', '$2b$10$xyz', 'SUPER_ADMIN', 'Yamnampet');
};

export const getDb = () => db;
`,
  'src/config/env.ts': `
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'supersecret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'refreshsecret',
  NODE_ENV: process.env.NODE_ENV || 'development'
};
`,
  'src/utils/response.ts': `
import { Response } from 'express';
export const success = (res: Response, data: any, message = 'Success') => res.json({ success: true, message, data });
export const error = (res: Response, message: string, statusCode = 400) => res.status(statusCode).json({ success: false, message });
export const paginated = (res: Response, data: any[], total: number, page: number, limit: number) => res.json({ success: true, data, meta: { total, page, limit, pages: Math.ceil(total / limit) } });
`,
  'src/utils/booking-id.ts': `
export const generateBookingId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'SVYT-2026-';
  for (let i = 0; i < 6; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
};
`,
  'src/utils/qr.ts': `
import QRCode from 'qrcode';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';

export const generateQrToken = (bookingId: string) => jwt.sign({ bookingId }, config.JWT_SECRET, { expiresIn: '7d' });
export const generateQrCode = async (data: string) => await QRCode.toDataURL(data);
`,
  'src/middleware/errorHandler.ts': `
import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(statusCode).json({
    success: false,
    message,
    ...(config.NODE_ENV === 'development' && { stack: err.stack })
  });
};
`,
  'src/middleware/auth.ts': `
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import { error } from '../utils/response';

export interface AuthRequest extends Request { user?: any; }

export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return error(res, 'Unauthorized', 401);
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return error(res, 'Invalid token', 401);
  }
};
`,
  'src/middleware/rbac.ts': `
import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { error } from '../utils/response';
import { UserRole } from '../types';

export const requireRole = (roles: UserRole[]) => (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return error(res, 'Forbidden', 403);
  }
  next();
};
`,
  'src/middleware/validate.ts': `
import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { error } from '../utils/response';

export const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return error(res, 'Validation failed', 400); // Should format errors
  }
  next();
};
`,
  'src/middleware/rateLimiter.ts': `
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests' }
});

export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many authentication attempts' }
});
`,
  'src/routes/auth.ts': `
import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getDb } from '../config/database';
import { config } from '../config/env';
import { success, error } from '../utils/response';
import { authLimiter } from '../middleware/rateLimiter';
import { v4 as uuidv4 } from 'uuid';
import { auth, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/register', authLimiter, async (req, res) => {
  const { name, email, phone, password, city } = req.body;
  const db = getDb();
  try {
    const hash = await bcrypt.hash(password, 10);
    const id = uuidv4();
    const insert = db.prepare('INSERT INTO users (id, name, email, phone, password_hash, role, city) VALUES (?, ?, ?, ?, ?, ?, ?)');
    insert.run(id, name, email, phone, hash, 'USER', city);
    success(res, { id, name, email, role: 'USER' }, 'Registered successfully');
  } catch (err) {
    error(res, 'Registration failed');
  }
});

router.post('/login', authLimiter, async (req, res) => {
  const { email, password } = req.body;
  const db = getDb();
  const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return error(res, 'Invalid credentials');
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return error(res, 'Invalid credentials');
  
  const token = jwt.sign({ id: user.id, role: user.role }, config.JWT_SECRET, { expiresIn: '1d' });
  success(res, { token, user: { id: user.id, name: user.name, role: user.role } }, 'Logged in successfully');
});

export default router;
`,
  'src/routes/sevas.ts': `
import { Router } from 'express';
import { getDb } from '../config/database';
import { success } from '../utils/response';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const sevas = db.prepare('SELECT * FROM sevas WHERE status = "ACTIVE"').all();
  success(res, sevas);
});

router.get('/:slug', (req, res) => {
  const db = getDb();
  const seva = db.prepare('SELECT * FROM sevas WHERE slug = ?').get(req.params.slug);
  success(res, seva);
});

export default router;
`,
  'src/routes/bookings.ts': `
import { Router } from 'express';
import { getDb } from '../config/database';
import { success, error } from '../utils/response';
import { auth, AuthRequest } from '../middleware/auth';
import { generateBookingId } from '../utils/booking-id';
import { v4 as uuidv4 } from 'uuid';
import { generateQrToken } from '../utils/qr';

const router = Router();

router.post('/', auth, (req: AuthRequest, res) => {
  const { seva_id, slot_id, date, num_devotees } = req.body;
  const db = getDb();
  
  const transaction = db.transaction(() => {
    const bookingId = generateBookingId();
    const qrToken = generateQrToken(bookingId);
    const id = uuidv4();
    
    db.prepare('INSERT INTO bookings (id, booking_id, user_id, seva_id, slot_id, date, num_devotees, status, payment_status, total_amount, qr_token) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id, bookingId, req.user.id, seva_id, slot_id, date, num_devotees, 'CONFIRMED', 'SUCCESS', 100, qrToken); // Simplified
      
    return bookingId;
  });
  
  try {
    const bId = transaction();
    success(res, { booking_id: bId }, 'Booking created successfully');
  } catch (err) {
    error(res, 'Booking failed');
  }
});

export default router;
`,
  'src/routes/schedule.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
export default router;
`,
  'src/routes/festivals.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
export default router;
`,
  'src/routes/announcements.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
export default router;
`,
  'src/routes/donations.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
export default router;
`,
  'src/routes/gallery.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
export default router;
`,
  'src/routes/faqs.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
export default router;
`,
  'src/routes/contact.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
export default router;
`,
  'src/routes/admin.ts': `
import { Router } from 'express';
import { requireRole } from '../middleware/rbac';
import { UserRole } from '../types';
import { auth } from '../middleware/auth';

const router = Router();
router.use(auth);
router.use(requireRole([UserRole.SUPER_ADMIN, UserRole.TEMPLE_ADMIN]));

router.get('/dashboard', (req, res) => {
  res.json({ success: true, data: { message: 'Pending verification by temple administration' } });
});

export default router;
`,
  'src/routes/health.ts': `
import { Router } from 'express';
const router = Router();
router.get('/', (req, res) => res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } }));
export default router;
`,
  'src/index.ts': `
import express from 'express';
import cors from 'cors';
import { config } from './config/env';
import { initDb } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';

import authRoutes from './routes/auth';
import sevaRoutes from './routes/sevas';
import bookingRoutes from './routes/bookings';
import scheduleRoutes from './routes/schedule';
import festivalRoutes from './routes/festivals';
import announcementRoutes from './routes/announcements';
import donationRoutes from './routes/donations';
import galleryRoutes from './routes/gallery';
import faqRoutes from './routes/faqs';
import contactRoutes from './routes/contact';
import adminRoutes from './routes/admin';
import healthRoutes from './routes/health';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(apiLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/sevas', sevaRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/festivals', festivalRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/health', healthRoutes);

app.use(errorHandler);

initDb();

app.listen(config.PORT, () => {
  console.log(\`Server running on port \${config.PORT}\`);
});
`
};

for (const [filepath, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(__dirname, filepath), content.trim() + '\\n');
}
console.log('Done generating files');
