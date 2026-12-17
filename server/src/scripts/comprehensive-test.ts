const BASE_URL = process.env.API_URL || 'http://localhost:5000/api';

interface TestResult {
  name: string;
  passed: boolean;
  message?: string;
  durationMs: number;
}

const results: TestResult[] = [];

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    const errorMsg = data?.error?.message || `HTTP ${res.status}: ${res.statusText}`;
    throw new Error(errorMsg);
  }
  return data;
}

async function runTest(name: string, fn: () => Promise<void>) {
  const start = Date.now();
  try {
    await fn();
    const duration = Date.now() - start;
    results.push({ name, passed: true, durationMs: duration });
    console.log(`  ✅ PASS: ${name} (${duration}ms)`);
  } catch (err: any) {
    const duration = Date.now() - start;
    const msg = err.message || 'Unknown error';
    results.push({ name, passed: false, message: msg, durationMs: duration });
    console.error(`  ❌ FAIL: ${name} (${duration}ms) - ${msg}`);
  }
}

async function runSuite() {
  console.log('\n========================================================');
  console.log('🕉️ SRI VENKATESWARA SWAMY TEMPLE - TEST SUITE RUNNER 🕉️');
  console.log('========================================================\n');

  let adminToken = '';
  let userToken = '';
  let sampleSeva: any = null;
  let sampleSlot: any = null;
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Authentication Tests
  console.log('--- 1. AUTHENTICATION & USER MANAGEMENT ---');
  await runTest('Admin Login (admin@svtemple.org)', async () => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@svtemple.org',
        password: 'admin123',
      }),
    });
    if (!res.success || !res.data.token) {
      throw new Error('Admin login failed');
    }
    adminToken = res.data.token;
  });

  await runTest('Devotee Login (ram@example.com)', async () => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'ram@example.com',
        password: 'devotee123',
      }),
    });
    if (!res.success || !res.data.token) {
      throw new Error('Devotee login failed');
    }
    userToken = res.data.token;
  });

  await runTest('Continue with Google Sign-In (/auth/google)', async () => {
    const res = await apiRequest('/auth/google', {
      method: 'POST',
      body: JSON.stringify({
        email: 'devotee.test@gmail.com',
        name: 'Devotee Google Test',
        googleId: 'google_1234567890',
        picture: 'https://lh3.googleusercontent.com/a/default-user',
      }),
    });
    if (!res.success || !res.data.token || res.data.user.email !== 'devotee.test@gmail.com') {
      throw new Error('Google sign-in failed');
    }
  });

  await runTest('Verify Devotee Profile (/auth/me)', async () => {
    const res = await apiRequest('/auth/me', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    if (!res.success || res.data.email !== 'ram@example.com') {
      throw new Error('Devotee profile verification failed');
    }
  });

  // 2. Sevas & Rituals API
  console.log('\n--- 2. SEVAS & RITUAL CATALOG ---');
  await runTest('List All Published Sevas (/sevas)', async () => {
    const res = await apiRequest('/sevas');
    const items = Array.isArray(res.data) ? res.data : res.data?.items;
    if (!res.success || !Array.isArray(items) || items.length === 0) {
      throw new Error('Failed to retrieve sevas list or list is empty');
    }
    sampleSeva = items.find((s: any) => s.slug === 'suprabhatham') || items[0];
  });

  await runTest('Get Single Seva Details (/sevas/:slug)', async () => {
    if (!sampleSeva) throw new Error('No sample seva found');
    const res = await apiRequest(`/sevas/${sampleSeva.slug}`);
    if (!res.success || res.data.slug !== sampleSeva.slug) {
      throw new Error('Failed to fetch individual seva');
    }
  });

  await runTest('Get Available Seva Slots (/sevas/:id/slots?date=...)', async () => {
    if (!sampleSeva) throw new Error('No sample seva found');
    const id = sampleSeva._id || sampleSeva.id;
    const res = await apiRequest(`/sevas/${id}/slots?date=${todayStr}`);
    if (!res.success || !Array.isArray(res.data)) {
      throw new Error('Failed to fetch seva slots');
    }
    sampleSlot = res.data[0];
  });

  // 3. Schedule, Announcements & Festivals
  console.log('\n--- 3. SCHEDULE, ANNOUNCEMENTS & FESTIVALS ---');
  await runTest("Get Today's Temple Schedule (/schedule/today)", async () => {
    const res = await apiRequest('/schedule/today');
    if (!res.success || (!res.data.schedules && !res.data.schedule)) {
      throw new Error('Failed to fetch today schedule');
    }
  });

  await runTest('Get Active Announcements (/announcements)', async () => {
    const res = await apiRequest('/announcements');
    if (!res.success || !Array.isArray(res.data)) {
      throw new Error('Failed to fetch announcements');
    }
  });

  await runTest('Get Upcoming Festivals (/festivals)', async () => {
    const res = await apiRequest('/festivals?status=UPCOMING');
    if (!res.success || !Array.isArray(res.data)) {
      throw new Error('Failed to fetch festivals');
    }
  });

  // 4. Media & Gallery Verification
  console.log('\n--- 4. DEVOTIONAL MEDIA & GALLERY ---');
  await runTest('Get Gallery Images (/media/images)', async () => {
    const res = await apiRequest('/media/images?limit=20');
    if (!res.success) {
      throw new Error('Failed to fetch gallery images');
    }
  });

  // 5. Booking Flow
  console.log('\n--- 5. SEVA BOOKING & MY BOOKINGS ---');
  await runTest('Create Seva Booking (/bookings)', async () => {
    if (!sampleSeva) throw new Error('No sample seva');
    if (!sampleSlot) {
      // If today has no slot, get slots for tomorrow or fallback slot
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      const slotsRes = await apiRequest(`/sevas/${sampleSeva._id || sampleSeva.id}/slots?date=${tomorrowStr}`);
      if (slotsRes.data && slotsRes.data.length > 0) {
        sampleSlot = slotsRes.data[0];
      }
    }

    if (!sampleSlot) throw new Error('No available slot found for testing booking');

    const res = await apiRequest('/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        sevaId: sampleSeva._id || sampleSeva.id,
        slotId: sampleSlot._id || sampleSlot.id,
        date: sampleSlot.date || todayStr,
        startTime: sampleSlot.startTime || '06:00',
        devoteeName: 'Ram Narayan Test',
        devoteePhone: '+919876543211',
        devoteeEmail: 'ram@example.com',
        gothram: 'Kashyapa',
        nakshatram: 'Rohini',
        numDevotees: 1,
        devotees: [
          { name: 'Ram Narayan Test', age: 32, gender: 'MALE', isPrimary: true },
        ],
      }),
    });

    if (!res.success || !res.data.booking) {
      throw new Error('Failed to create booking');
    }
  });

  await runTest('Fetch Devotee Booking History (/bookings/my-bookings)', async () => {
    const res = await apiRequest('/bookings/my-bookings', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    if (!res.success || !Array.isArray(res.data)) {
      throw new Error('Failed to fetch user bookings');
    }
  });

  // 6. Donations
  console.log('\n--- 6. SACRED DONATION SCHEMES ---');
  await runTest('Get Donation Schemes (/donations/categories)', async () => {
    const res = await apiRequest('/donations/categories');
    if (!res.success || !Array.isArray(res.data)) {
      throw new Error('Failed to fetch donation schemes');
    }
  });

  // 7. Admin Dashboard & Metrics
  console.log('\n--- 7. TEMPLE ADMIN OPERATIONS ---');
  await runTest('Admin Dashboard Overview (/admin/dashboard)', async () => {
    const res = await apiRequest('/admin/dashboard', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.success || !res.data) {
      throw new Error('Failed to fetch admin dashboard metrics');
    }
  });

  // Summary
  console.log('\n========================================================');
  console.log('📊 TEST EXECUTION SUMMARY:');
  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = total - passed;

  console.log(`  Total Tests: ${total}`);
  console.log(`  Passed:      ${passed}`);
  console.log(`  Failed:      ${failed}`);
  console.log('========================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runSuite().catch(err => {
  console.error('Fatal Test Suite Error:', err);
  process.exit(1);
});
