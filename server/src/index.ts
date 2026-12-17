import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/env';
import connectDB from './config/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { generalLimiter } from './middleware/rateLimiter';
import { expireHolds } from './services/booking.service';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Routes
import authRoutes from './routes/auth';
import sevasRoutes from './routes/sevas';
import bookingsRoutes from './routes/bookings';
import scheduleRoutes from './routes/schedule';
import festivalsRoutes from './routes/festivals';
import announcementsRoutes from './routes/announcements';
import donationsRoutes from './routes/donations';
import galleryRoutes from './routes/gallery';
import faqsRoutes from './routes/faqs';
import contactRoutes from './routes/contact';
import adminRoutes from './routes/admin';
import paymentsRoutes from './routes/payments';
import meRoutes from './routes/me';
import mediaRoutes from './routes/media';
import healthRoutes from './routes/health';

async function startServer() {
  // Initialize MongoDB connection
  await connectDB();

  // Seed if empty
  const { seedDatabase } = await import('./seed');
  await seedDatabase();

  const app = express();
  app.set('trust proxy', 1);

  // Security
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );
  const allowedOrigins = new Set(
    [
      config.frontend.url,
      process.env.RENDER_EXTERNAL_URL,
      'http://localhost:5174',
      'http://localhost:5173',
    ].filter(Boolean) as string[]
  );
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-razorpay-signature'],
    })
  );

  // Body parsing (support raw body for webhook verification if needed)
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(compression());

  // Logging
  if (!config.isProduction()) {
    app.use(morgan('dev'));
  } else {
    app.use(morgan('combined'));
  }

  // Rate limiting
  app.use('/api/', generalLimiter);

  // Static files for uploads
  const uploadsDir = path.resolve(__dirname, '../uploads');
  app.use('/uploads', express.static(uploadsDir));

  // Request ID middleware
  app.use((req, _res, next) => {
    (req as any).requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    next();
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/sevas', sevasRoutes);
  app.use('/api/bookings', bookingsRoutes);
  app.use('/api/schedule', scheduleRoutes);
  app.use('/api/festivals', festivalsRoutes);
  app.use('/api/announcements', announcementsRoutes);
  app.use('/api/donations', donationsRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/faqs', faqsRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/payments', paymentsRoutes);
  app.use('/api/me', meRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/health', healthRoutes);
  app.use('/api/health', healthRoutes);

  // Serve compiled Vite frontend in production/unified cloud builds when client/dist exists
  const clientDistDir = path.resolve(__dirname, '../../client/dist');
  const hasClientDist = fs.existsSync(path.join(clientDistDir, 'index.html'));

  if (hasClientDist && config.isProduction()) {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path === '/health') {
        next();
        return;
      }
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  } else {
    // Root endpoint with friendly API info in dev/API-only mode
    app.get('/', (_req, res) => {
      res.status(200).json({
        success: true,
        data: {
          name: 'Sri Ranganatha Swamy Temple Portal API',
          kshetram: 'Uttara Srivilliputhur - Yamnampet & Edulabad',
          status: 'online',
          version: '1.0.0',
          frontendUrl: config.frontend.url,
          endpoints: {
            health: '/api/health',
            sevas: '/api/sevas',
            schedule: '/api/schedule',
            festivals: '/api/festivals',
            announcements: '/api/announcements',
            gallery: '/api/gallery',
            faqs: '/api/faqs',
            contact: '/api/contact',
            donations: '/api/donations',
            auth: '/api/auth',
            bookings: '/api/bookings',
          },
        },
      });
    });
  }

  // Background worker for expiring payment holds (runs every 60s)
  setInterval(async () => {
    try {
      const expiredCount = await expireHolds();
      if (expiredCount > 0) {
        console.log(`⏱️ Auto-released ${expiredCount} expired booking hold(s)`);
      }
    } catch (err: any) {
      console.error('Error in hold expiration worker:', err.message);
    }
  }, 60 * 1000);

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  app.listen(config.port, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║   🙏 Sri Venkateswara Swamy Temple - API Server 🙏   ║
║   Yamnampet Digital Portal                            ║
║   • Database: MongoDB Atlas / Local                   ║
║   • Payment Gateway: Razorpay                         ║
║   Running on port ${config.port}                             ║
║   Environment: ${config.nodeEnv}                       ║
╚═══════════════════════════════════════════════════════╝
    `);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});