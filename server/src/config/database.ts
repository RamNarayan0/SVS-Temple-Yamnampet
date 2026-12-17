import mongoose from 'mongoose';
import dns from 'dns';
import { config } from './env.js';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {
  // Use system default DNS
}

const connectDB = async (): Promise<void> => {
  const options: mongoose.ConnectOptions = {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 8000,
    retryWrites: true,
    retryReads: true,
  };

  try {
    console.log(`📡 Connecting to MongoDB: ${config.mongoUri.replace(/:([^:@]{4})[^:@]*@/, ':****@')}`);
    await mongoose.connect(config.mongoUri, options);
    console.log(`✅ MongoDB connected successfully: ${mongoose.connection.host}`);
  } catch (primaryErr: any) {
    console.warn(`⚠️ Primary MongoDB connection failed (${primaryErr.message}). Attempting local fallback...`);
    try {
      await mongoose.connect('mongodb://localhost:27017/yamnampet_temple', options);
      console.log(`✅ MongoDB local fallback connected: ${mongoose.connection.host}`);
    } catch (fallbackErr: any) {
      console.error(`❌ Both primary and local MongoDB connections failed: ${fallbackErr.message}`);
    }
  }

  mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️ MongoDB disconnected.');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('✅ MongoDB reconnected');
  });

  const gracefulShutdown = async (signal: string) => {
    console.log(`\n${signal} received. Closing MongoDB connection...`);
    await mongoose.connection.close();
    process.exit(0);
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
};

export const isDbConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

export default connectDB;