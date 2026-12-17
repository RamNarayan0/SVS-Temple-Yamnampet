import dotenv from 'dotenv';
dotenv.config();

// Validate required environment variables in production
const requiredVars = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
for (const v of requiredVars) {
  if (!process.env[v] && process.env.NODE_ENV === 'production') {
    console.error(`❌ Missing required environment variable: ${v}`);
    process.exit(1);
  }
}

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/yamnampet_temple',

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production',
    expiresIn: '24h',
    refreshExpiresIn: '7d',
  },

  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:5173',
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key',
    keySecret: process.env.RAZORPAY_KEY_SECRET || 'test_secret_placeholder',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'test_webhook_secret',
    currency: 'INR',
    // Whether real keys are configured
    isConfigured: Boolean(
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_KEY_ID !== 'rzp_test_placeholder_key'
    ),
  },

  upload: {
    maxSize: 5 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    dir: process.env.UPLOAD_DIR || './uploads',
  },

  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'production' ? 100 : 1000,
    authMax: process.env.NODE_ENV === 'production' ? 15 : 200,
    bookingMax: process.env.NODE_ENV === 'production' ? 20 : 200,
    contactMax: process.env.NODE_ENV === 'production' ? 5 : 50,
  },

  booking: {
    holdDurationMinutes: parseInt(process.env.BOOKING_HOLD_MINUTES || '10', 10),
    maxDevoteesPerBooking: 10,
    advanceBookingDays: 30,
  },

  isProduction(): boolean {
    return this.nodeEnv === 'production';
  },
};