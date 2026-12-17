import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:5001/api';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5174';

let passed = 0;
let failed = 0;

async function runTest(name: string, fn: () => Promise<void>) {
  const start = Date.now();
  try {
    await fn();
    const duration = Date.now() - start;
    console.log(`  ✅ PASS: ${name} (${duration}ms)`);
    passed++;
  } catch (error: any) {
    const duration = Date.now() - start;
    console.error(`  ❌ FAIL: ${name} (${duration}ms)`);
    if (error.response) {
      console.error(`     HTTP ${error.response.status}:`, JSON.stringify(error.response.data));
    } else {
      console.error(`     Error:`, error.message);
    }
    failed++;
  }
}

async function main() {
  console.log('\n================================================================');
  console.log('🕉️ SRI RANGANATHA SWAMY TEMPLE - COMPREHENSIVE E2E AUDIT 🕉️');
  console.log('================================================================\n');

  let devoteeToken = '';
  let adminToken = '';
  let testSeva: any = null;
  let testSlot: any = null;
  let createdBookingId = '';
  let createdAudioTrackId = '';

  // 1. FRONTEND SERVER AVAILABILITY
  console.log('--- 1. FRONTEND SERVER & CLIENT BUNDLE ---');
  await runTest('Frontend Vite Server is serving index.html', async () => {
    const res = await axios.get(FRONTEND_URL);
    if (res.status !== 200 || !res.data.includes('Sri Ranganatha Swamy Temple')) {
      throw new Error('Frontend server response did not include temple title');
    }
  });

  // 2. AUTHENTICATION & GOOGLE SIGN IN
  console.log('\n--- 2. AUTHENTICATION & IDENTITY ---');
  await runTest('Admin Login (admin@svtemple.org / admin123)', async () => {
    const res = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@svtemple.org',
      password: 'admin123',
    });
    if (!res.data.success || !res.data.data.token) throw new Error('Token not returned');
    adminToken = res.data.data.token;
  });

  await runTest('Devotee Login (ram@example.com / devotee123)', async () => {
    const res = await axios.post(`${API_URL}/auth/login`, {
      email: 'ram@example.com',
      password: 'devotee123',
    });
    if (!res.data.success || !res.data.data.token) throw new Error('Token not returned');
    devoteeToken = res.data.data.token;
  });

  await runTest('Reject Unverified Google Sign-In (/api/auth/google)', async () => {
    try {
      await axios.post(`${API_URL}/auth/google`, {
        googleId: 'google-test-id-98765',
        email: 'devotee.google@example.com',
        name: 'Sri Google Devotee',
      });
      throw new Error('Expected unverified Google sign-in to be rejected');
    } catch (err: any) {
      if (err.response?.status !== 401) {
        throw new Error(`Expected HTTP 401, got ${err.response?.status || err.message}`);
      }
    }
  });

  await runTest('Fetch Devotee Profile with Token (/api/auth/me)', async () => {
    const res = await axios.get(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${devoteeToken}` },
    });
    if (!res.data.success || res.data.data.email !== 'ram@example.com') {
      throw new Error('Profile mismatch');
    }
  });

  // 3. SEVAS & RITUAL CATALOG
  console.log('\n--- 3. SEVAS CATALOG & AVAILABILITY ---');
  await runTest('List Published Sevas (/api/sevas)', async () => {
    const res = await axios.get(`${API_URL}/sevas`);
    const items = Array.isArray(res.data.data) ? res.data.data : res.data.data?.items;
    if (!res.data.success || !Array.isArray(items) || items.length === 0) {
      throw new Error('No sevas found');
    }
    testSeva = items.find((s: any) => s.slug === 'suprabhatham') || items[0];
  });

  await runTest('Get Single Seva Details (/api/sevas/:slug)', async () => {
    if (!testSeva) throw new Error('No test seva found');
    const res = await axios.get(`${API_URL}/sevas/${testSeva.slug}`);
    if (!res.data.success || res.data.data.slug !== testSeva.slug) {
      throw new Error('Seva detail fetch failed');
    }
  });

  await runTest('Check Seva Slots (/api/sevas/:id/slots)', async () => {
    if (!testSeva) throw new Error('No test seva found');
    const today = new Date().toISOString().split('T')[0];
    const sevaId = testSeva._id || testSeva.id;
    const res = await axios.get(`${API_URL}/sevas/${sevaId}/slots?date=${today}`);
    if (!res.data.success || !Array.isArray(res.data.data)) {
      throw new Error('Could not fetch slots');
    }
    if (res.data.data.length > 0) {
      testSlot = res.data.data[0];
    } else {
      // Look for tomorrow if today's slots completed
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      const tomorrowRes = await axios.get(`${API_URL}/sevas/${sevaId}/slots?date=${tomorrowStr}`);
      if (tomorrowRes.data.data?.length > 0) {
        testSlot = tomorrowRes.data.data[0];
      }
    }
  });

  // 4. TEMPLE DAILY SCHEDULE & DARSHAN
  console.log('\n--- 4. DAILY SCHEDULE, DARSHAN & ANNOUNCEMENTS ---');
  await runTest("Get Today's Temple Schedule (/api/schedule/today)", async () => {
    const res = await axios.get(`${API_URL}/schedule/today`);
    if (!res.data.success) throw new Error('Failed to fetch schedule');
  });

  await runTest('Get Active Temple Announcements (/api/announcements)', async () => {
    const res = await axios.get(`${API_URL}/announcements`);
    if (!res.data.success || !Array.isArray(res.data.data)) {
      throw new Error('Failed to fetch announcements');
    }
  });

  await runTest('Get Upcoming Temple Festivals (/api/festivals?status=UPCOMING)', async () => {
    const res = await axios.get(`${API_URL}/festivals?status=UPCOMING`);
    if (!res.data.success || !Array.isArray(res.data.data)) {
      throw new Error('Failed to fetch festivals');
    }
  });

  // 5. SACRED AUDIO & MEDIA GALLERY
  console.log('\n--- 5. DEVOTIONAL AUDIO & AUTHENTIC GALLERY ---');
  await runTest('Fetch Approved Sacred Audio Tracks (/api/media/audio)', async () => {
    const res = await axios.get(`${API_URL}/media/audio`);
    if (!res.data.success || !Array.isArray(res.data.data)) {
      throw new Error('Failed to fetch audio tracks');
    }
  });

  await runTest('Fetch Gallery Images (/api/media/images)', async () => {
    const res = await axios.get(`${API_URL}/media/images?limit=20`);
    if (!res.data.success) {
      throw new Error('Failed to fetch media images');
    }
  });

  await runTest('Fetch Gallery Videos (/api/media/videos)', async () => {
    const res = await axios.get(`${API_URL}/media/videos`);
    if (!res.data.success || !Array.isArray(res.data.data)) {
      throw new Error('Failed to fetch media videos');
    }
  });

  await runTest('Admin List Gallery Videos (GET /api/media/admin/videos)', async () => {
    const res = await axios.get(`${API_URL}/media/admin/videos`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.data.success || !Array.isArray(res.data.data)) {
      throw new Error('Failed to fetch admin media videos');
    }
  });

  // 6. ADMIN AUDIO MANAGEMENT
  console.log('\n--- 6. ADMIN DEVOTIONAL AUDIO MANAGEMENT ---');
  await runTest('Admin Register Sacred Audio Track (POST /api/media/admin/audio)', async () => {
    const res = await axios.post(
      `${API_URL}/media/admin/audio`,
      {
        title: 'Om Namo Venkatesaya - Vedic Chants (E2E Test)',
        titleTe: 'ఓం నమో వేంకటేశాయ వైదిక స్తోత్రం',
        description: 'Vedic chanting in glorification of Sri Venkateswara Swamy Yamnampet',
        audioUrl: 'https://example.com/audio/om-namo-venkatesaya-test.mp3',
        fallbackAudioUrl: 'https://example.com/audio/om-namo-venkatesaya-fallback.mp3',
        duration: 240,
        sourceType: 'TEMPLE_RECORDING',
        licenseStatus: 'VERIFIED',
        isApproved: true,
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      }
    );
    if (!res.data.success || !res.data.data._id) {
      throw new Error('Failed to register audio track');
    }
    createdAudioTrackId = res.data.data._id;
  });

  await runTest('Admin Toggle Track Approval (PATCH /api/media/admin/audio/:id/approve)', async () => {
    const res = await axios.patch(
      `${API_URL}/media/admin/audio/${createdAudioTrackId}/approve`,
      { isApproved: false },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    if (!res.data.success || res.data.data.isApproved !== false) {
      throw new Error('Failed to update approval status');
    }
  });

  await runTest('Admin Delete Audio Track (DELETE /api/media/admin/audio/:id)', async () => {
    const res = await axios.delete(`${API_URL}/media/admin/audio/${createdAudioTrackId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.data.success) {
      throw new Error('Failed to delete audio track');
    }
  });

  // 7. SEVA BOOKING & MY BOOKINGS FLOW
  console.log('\n--- 7. SEVA BOOKING & DEVOTEE JOURNEY ---');
  await runTest('Create Seva Booking (POST /api/bookings)', async () => {
    if (!testSeva || !testSlot) throw new Error('Missing seva or slot for booking test');
    const today = new Date().toISOString().split('T')[0];
    const res = await axios.post(
      `${API_URL}/bookings`,
      {
        sevaId: testSeva._id || testSeva.id,
        slotId: testSlot._id || testSlot.id,
        date: testSlot.date || today,
        startTime: testSlot.startTime || '06:00',
        devoteeName: 'Sri Google Devotee',
        devoteePhone: '+919876543210',
        devoteeEmail: 'devotee.google@example.com',
        gothram: 'Kashyapa',
        nakshatram: 'Rohini',
        numDevotees: 1,
        devotees: [
          { name: 'Sri Google Devotee', age: 32, gender: 'MALE', isPrimary: true },
        ],
      },
      {
        headers: { Authorization: `Bearer ${devoteeToken}` },
      }
    );
    if (!res.data.success || !res.data.data.booking) {
      throw new Error('Booking creation failed');
    }
    const createdBooking = res.data.data.booking;
    createdBookingId = (createdBooking._id || createdBooking.id || createdBooking.bookingId).toString();
  });

  await runTest('Devotee My Bookings History (GET /api/bookings/my-bookings)', async () => {
    const res = await axios.get(`${API_URL}/bookings/my-bookings`, {
      headers: { Authorization: `Bearer ${devoteeToken}` },
    });
    if (!res.data.success || !Array.isArray(res.data.data) || res.data.data.length === 0) {
      throw new Error('My bookings history empty');
    }
    const found = res.data.data.find((b: any) =>
      String(b._id) === createdBookingId ||
      String(b.id) === createdBookingId ||
      String(b.bookingId) === createdBookingId ||
      String(b.booking_id) === createdBookingId
    );
    if (!found) throw new Error('Created booking not present in history');
  });

  // 8. SACRED DONATIONS & ADMIN DASHBOARD
  console.log('\n--- 8. DONATIONS & ADMIN DASHBOARD ---');
  await runTest('Get Sacred Donation Categories (/api/donations/categories)', async () => {
    const res = await axios.get(`${API_URL}/donations/categories`);
    if (!res.data.success || !Array.isArray(res.data.data)) {
      throw new Error('Donation categories fetch failed');
    }
  });

  await runTest('Admin Dashboard Statistics (/api/admin/dashboard)', async () => {
    const res = await axios.get(`${API_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.data.success || typeof res.data.data.totalBookings !== 'number') {
      throw new Error('Admin dashboard metric missing');
    }
  });

  console.log('\n================================================================');
  console.log(`📊 AUDIT SUMMARY: Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
