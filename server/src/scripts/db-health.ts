import mongoose from 'mongoose';
import dns from 'dns';
import { config } from '../config/env.js';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch {
  // Use system default DNS
}

async function checkHealth() {
  const localUri = 'mongodb://localhost:27017/yamnampet_temple';
  try {
    const start = Date.now();
    let mode = 'Primary Atlas';
    try {
      await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
    } catch (primaryErr: any) {
      console.warn(`Primary Atlas unreachable (${primaryErr.message}); checking local fallback...`);
      await mongoose.connect(localUri, { serverSelectionTimeoutMS: 5000 });
      mode = 'Local Fallback';
    }
    const ping = Date.now() - start;

    const collections = await mongoose.connection.db?.listCollections().toArray();
    console.log(`MongoDB Health Status: OK (${mode})`);
    console.log(`Database: ${mongoose.connection.name} (${mongoose.connection.host})`);
    console.log(`Latency: ${ping}ms`);
    console.log('Collections:', collections?.map(c => c.name).join(', '));
    await mongoose.connection.close();
    process.exit(0);
  } catch (err: any) {
    console.error('MongoDB Health Status: FAILED -', err.message);
    process.exit(1);
  }
}

checkHealth();
