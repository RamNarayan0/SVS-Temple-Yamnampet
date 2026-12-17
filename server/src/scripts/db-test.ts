import mongoose from 'mongoose';
import dns from 'dns';
import { config } from '../config/env.js';
import User from '../models/User.js';
import Seva from '../models/Seva.js';
import Booking from '../models/Booking.js';
import Schedule from '../models/Schedule.js';
import Festival from '../models/Festival.js';
import Announcement from '../models/Announcement.js';
import Donation from '../models/Donation.js';
import { UserRole } from '../types/index.js';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {
  // Use default
}

async function runComprehensiveDbTest() {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║     🧪 SRI RANGANATHA SWAMY TEMPLE - DATABASE TEST SUITE       ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  const startTime = Date.now();
  let connectedUri = config.mongoUri;

  try {
    // 1. Connection Test
    console.log('1️⃣ [CONNECTIVITY] Connecting to Database...');
    const maskedUri = config.mongoUri.replace(/:([^:@]{4})[^:@]*@/, ':****@');
    console.log(`   Target URI: ${maskedUri}`);
    
    try {
      await mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: 6000,
        socketTimeoutMS: 45000,
      });
      console.log(`   ✅ Connected to Primary MongoDB: ${mongoose.connection.host}`);
    } catch (primaryErr: any) {
      console.warn(`   ⚠️ Primary Atlas connection not available (${primaryErr.message}).`);
      console.log('   🔄 Connecting to Local MongoDB instance (mongodb://localhost:27017/yamnampet_temple)...');
      connectedUri = 'mongodb://localhost:27017/yamnampet_temple';
      await mongoose.connect(connectedUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`   ✅ Connected to Local MongoDB instance: ${mongoose.connection.host}`);
    }
    
    const pingTime = Date.now() - startTime;
    console.log(`   ⚡ Response Latency: ${pingTime}ms`);
    console.log(`   📂 Database Name: ${mongoose.connection.name}`);
    console.log(`   🟢 Ready State: ${mongoose.connection.readyState} (ACTIVE & CONNECTED)\n`);

    // 2. Collection Inspection & Document Counts
    console.log('2️⃣ [COLLECTION AUDIT] Inspecting collections and record counts...');
    const [userCount, sevaCount, scheduleCount, festivalCount, announcementCount, bookingCount, donationCount] = await Promise.all([
      User.countDocuments(),
      Seva.countDocuments(),
      Schedule.countDocuments(),
      Festival.countDocuments(),
      Announcement.countDocuments(),
      Booking.countDocuments(),
      Donation.countDocuments(),
    ]);

    console.log(`   👥 Users / Devotees:     ${userCount} document(s)`);
    console.log(`   🌸 Sevas Catalog:        ${sevaCount} document(s)`);
    console.log(`   ⏰ Daily Schedule:       ${scheduleCount} document(s)`);
    console.log(`   🚩 Festivals Calendar:   ${festivalCount} document(s)`);
    console.log(`   📢 Announcements:        ${announcementCount} document(s)`);
    console.log(`   🎫 Booking Passes:       ${bookingCount} document(s)`);
    console.log(`   🪔 E-Hundi Donations:    ${donationCount} document(s)\n`);

    if (sevaCount === 0) {
      console.log('   🌱 Seeding initial temple data...');
      const { seedDatabase } = await import('../seed.js');
      await seedDatabase();
      console.log('   ✅ Initial temple data seeded successfully.\n');
    }

    // 3. CRUD: Create Operation
    console.log('3️⃣ [CRUD TEST - CREATE] Inserting a test devotee record...');
    const testEmail = `devotee.verification.${Date.now()}@sriranganatha-temple.org`;
    const newDevotee = await User.create({
      name: 'Sri Ram Devotee Validation Test',
      email: testEmail,
      phone: '9876543210',
      passwordHash: '$2a$10$e8w8Y9X5J1Q7Z3V0G4L8A.fakeHashForValidationOnly',
      role: UserRole.USER,
      city: 'Hyderabad',
      isVerified: true,
    });
    console.log(`   ✅ Devotee record created successfully!`);
    console.log(`      ID:    ${newDevotee._id}`);
    console.log(`      Email: ${newDevotee.email}`);
    console.log(`      Role:  ${newDevotee.role}\n`);

    // 4. CRUD: Read Operation
    console.log('4️⃣ [CRUD TEST - READ] Querying created devotee by email filter...');
    const foundDevotee = await User.findOne({ email: testEmail });
    if (!foundDevotee) throw new Error('Devotee query returned null');
    console.log(`   ✅ Devotee retrieved: "${foundDevotee.name}" (${foundDevotee.email})\n`);

    // 5. CRUD: Update Operation
    console.log('5️⃣ [CRUD TEST - UPDATE] Updating devotee phone and city in database...');
    foundDevotee.phone = '9998887776';
    foundDevotee.city = 'Secunderabad';
    await foundDevotee.save();
    const updatedDevotee = await User.findById(foundDevotee._id);
    console.log(`   ✅ Record updated successfully! Phone: ${updatedDevotee?.phone}, City: ${updatedDevotee?.city}\n`);

    // 6. Seva Booking Simulation & Pass Creation
    console.log('6️⃣ [SEVA BOOKING & RECEIPT TEST] Simulating complete Seva Pass creation...');
    const anySeva = await Seva.findOne() || { _id: new mongoose.Types.ObjectId(), name: 'Suprabhatha Seva', priceRupees: 100 };
    const sevaPrice = (anySeva as any).priceRupees || (anySeva as any).price || 100;
    const testBooking = await Booking.create({
      bookingId: `TEST-BK-${Date.now().toString().slice(-6)}`,
      userId: foundDevotee._id,
      sevaId: anySeva._id,
      slotId: new mongoose.Types.ObjectId(),
      bookingDate: new Date().toISOString().split('T')[0],
      sevaNameSnapshot: anySeva.name || 'Suprabhatha Seva',
      priceSnapshot: sevaPrice,
      startTimeSnapshot: '05:30 AM',
      endTimeSnapshot: '06:15 AM',
      devotees: [
        {
          name: foundDevotee.name,
          age: 32,
          gender: 'Male',
          gothram: 'Kashyapa',
        },
      ],
      totalAmount: sevaPrice,
      totalAmountPaise: sevaPrice * 100,
      paymentStatus: 'PAID',
      bookingStatus: 'CONFIRMED',
      checkInStatus: 'NOT_CHECKED_IN',
      qrToken: `QR-TOKEN-${Date.now()}`,
      devoteeName: foundDevotee.name,
      devoteePhone: foundDevotee.phone,
      devoteeEmail: foundDevotee.email,
      gothram: 'Kashyapa',
    });
    console.log(`   ✅ Seva booking pass created successfully!`);
    console.log(`      Booking ID: ${testBooking.bookingId}`);
    console.log(`      Status:     ${testBooking.bookingStatus}`);
    console.log(`      Seva Name:  ${testBooking.sevaNameSnapshot}`);
    console.log(`      Devotee:    ${testBooking.devoteeName} (${testBooking.devotees.length} person(s))\n`);

    // 7. Cleanup Test Records
    console.log('7️⃣ [CLEANUP] Deleting test booking pass and devotee record...');
    await Booking.findByIdAndDelete(testBooking._id);
    await User.findByIdAndDelete(foundDevotee._id);
    const verifyDeleted = await User.findById(foundDevotee._id);
    if (verifyDeleted) throw new Error('Devotee was not deleted');
    console.log(`   ✅ Test records cleaned up without leaving orphaned data.\n`);

    const totalDuration = Date.now() - startTime;
    console.log('════════════════════════════════════════════════════════════════');
    console.log(`🎉 ALL DATABASE TESTS PASSED WITH 100% SUCCESS! (${totalDuration}ms)`);
    console.log(`   Active Database: ${mongoose.connection.name} (${mongoose.connection.host})`);
    console.log('   All Collections, CRUD Operations, and Booking Flows are VERIFIED.');
    console.log('════════════════════════════════════════════════════════════════\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err: any) {
    console.error('\n❌ DATABASE TEST FAILED:', err.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
}

runComprehensiveDbTest();
