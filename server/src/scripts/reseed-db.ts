import mongoose from 'mongoose';
import { config } from '../config/env.js';
import { seedDatabase } from '../seed.js';

async function run() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(config.mongoUri);
  console.log('Connected. Running forced reseed with official temple data...');
  await seedDatabase(true);
  console.log('Reseed complete. Disconnecting...');
  await mongoose.disconnect();
  console.log('Done!');
  process.exit(0);
}

run().catch((err) => {
  console.error('Reseed error:', err);
  process.exit(1);
});
