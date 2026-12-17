import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { formatCurrency, formatTime, getStatusColor, formatDate } from '../lib/utils';

type AccountTab = 'overview' | 'payments' | 'donations' | 'receipts' | 'profile' | 'notifications';

export default function Account() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get('tab') as AccountTab) || 'overview';
  const [overview, setOverview] = useState<any | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth?redirect=/account');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);

    if (activeTab === 'overview') {
      api
        .get('/me/overview')
        .then((res) => {
          if (res.data.success) setOverview(res.data.data);
        })
        .finally(() => setLoading(false));
    } else if (activeTab === 'payments') {
      api
        .get('/me/payments')
        .then((res) => {
          if (res.data.success) setPayments(res.data.data || []);
        })
        .finally(() => setLoading(false));
    } else if (activeTab === 'donations') {
      api
        .get('/me/donations')
        .then((res) => {
          if (res.data.success) setDonations(res.data.data || []);
        })
        .finally(() => setLoading(false));
    } else if (activeTab === 'receipts') {
      api
        .get('/me/receipts')
        .then((res) => {
          if (res.data.success) setReceipts(res.data.data || []);
        })
        .finally(() => setLoading(false));
    } else if (activeTab === 'notifications') {
      api
        .get('/me/notifications')
        .then((res) => {
          if (res.data.success) setNotifications(res.data.data || []);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [activeTab, isAuthenticated]);

  const handleTabChange = (tab: AccountTab) => {
    setSearchParams({ tab });
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileSuccess('');

    try {
      const res = await api.put('/auth/profile', profileForm);
      if (res.data.success) {
        setProfileSuccess('Profile updated successfully.');
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Devotee Welcome Header */}
      <div className="bg-gradient-to-r from-temple-maroon to-red-950 text-white p-6 sm:p-8 rounded-3xl shadow-lg mb-8 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-temple-gold/20 border-2 border-temple-gold flex items-center justify-center text-2xl font-bold text-temple-gold">
            {user?.name?.charAt(0) || 'D'}
          </div>
          <div>
            <span className="text-temple-gold text-xs font-semibold tracking-wider uppercase block">
              Namaste & Welcome
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold mt-0.5">{user?.name}</h1>
            <p className="text-xs text-gray-300 mt-1">
              📱 {user?.phone} • ✉️ {user?.email}
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            to="/my-bookings"
            className="px-4 py-2.5 bg-temple-gold text-temple-maroon font-bold rounded-xl text-sm hover:bg-yellow-400 transition shadow"
          >
            📋 My Bookings
          </Link>
          <button
            onClick={logout}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium transition"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Account Navigation Tabs */}
      <div className="flex border-b border-gray-200 mb-8 gap-2 sm:gap-6 overflow-x-auto">
        {[
          { key: 'overview', label: 'Overview', icon: '📊' },
          { key: 'payments', label: 'Payment History', icon: '💳' },
          { key: 'donations', label: 'Donations (Hundi)', icon: '💰' },
          { key: 'receipts', label: 'Receipts & Passes', icon: '🧾' },
          { key: 'profile', label: 'Profile Settings', icon: '👤' },
          { key: 'notifications', label: 'Notifications', icon: '🔔' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => handleTabChange(t.key as AccountTab)}
            className={`pb-3 px-2 text-sm font-semibold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
              activeTab === t.key
                ? 'border-temple-maroon text-temple-maroon'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Hero: Next Upcoming Seva Card */}
          {overview?.nextBooking ? (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-temple-gold/30 shadow-md relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <span className="text-xs font-bold text-temple-maroon px-3 py-1 bg-temple-gold/20 rounded-full flex items-center gap-1">
                  🙏 Next Upcoming Seva
                </span>
                <span className="text-xs font-mono text-gray-400">ID: {overview.nextBooking.bookingId}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-2 space-y-2">
                  <h2 className="text-2xl font-bold text-temple-maroon">{overview.nextBooking.sevaName}</h2>
                  {overview.nextBooking.sevaTeluguName && (
                    <p className="text-sm text-gray-400">{overview.nextBooking.sevaTeluguName}</p>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-400 block">Date</span>
                      <span className="font-bold text-gray-800 text-sm">
                        {formatDate(overview.nextBooking.date)}
                      </span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-400 block">Timings</span>
                      <span className="font-bold text-gray-800 text-sm">
                        {formatTime(overview.nextBooking.startTime)}
                      </span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <span className="text-gray-400 block">Devotees</span>
                      <span className="font-bold text-gray-800 text-sm">
                        {overview.nextBooking.devotees} Person(s)
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Link
                      to={`/my-bookings/${overview.nextBooking.bookingId}`}
                      className="px-4 py-2 bg-temple-maroon text-white text-xs font-semibold rounded-lg hover:bg-temple-maroon/90 transition"
                    >
                      View Booking Record
                    </Link>
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 border border-gray-300 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-50 transition"
                    >
                      🖨️ Print Pass
                    </button>
                  </div>
                </div>

                {overview.nextBooking.qrCode && (
                  <div className="text-center p-4 bg-temple-ivory rounded-2xl border border-temple-gold/20">
                    <p className="text-xs font-bold text-temple-maroon mb-2">Gate Entry QR Pass</p>
                    <img
                      src={overview.nextBooking.qrCode}
                      alt="Next Seva QR"
                      className="w-36 h-36 mx-auto rounded-lg border border-gray-200 bg-white p-1 shadow-sm"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">Ready for Entrance Scan</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm text-center">
              <span className="text-4xl mb-2 block">📿</span>
              <h3 className="text-lg font-bold text-gray-800">No Upcoming Sevas Scheduled</h3>
              <p className="text-gray-500 text-sm mt-1 mb-6">
                Book Archana, Suprabhatham, Abhishekam, or Darshan slots online
              </p>
              <Link
                to="/sevas"
                className="px-6 py-2.5 bg-temple-gold text-temple-maroon font-bold rounded-xl text-sm shadow hover:bg-yellow-400 transition"
              >
                Browse Temple Sevas
              </Link>
            </div>
          )}

          {/* Quick Statistics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-400 font-medium uppercase">Upcoming</p>
              <p className="text-2xl font-bold text-temple-maroon mt-1">
                {overview?.stats?.upcoming || 0}
              </p>
              <p className="text-[10px] text-gray-400 mt-1">Scheduled Sevas</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-400 font-medium uppercase">Completed</p>
              <p className="text-2xl font-bold text-green-700 mt-1">
                {overview?.stats?.past || 0}
              </p>
              <p className="text-[10px] text-gray-400 mt-1">Historical Darshans</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-400 font-medium uppercase">Cancelled</p>
              <p className="text-2xl font-bold text-gray-500 mt-1">
                {overview?.stats?.cancelled || 0}
              </p>
              <p className="text-[10px] text-gray-400 mt-1">Released Slots</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-xs text-gray-400 font-medium uppercase">Hundi Offerings</p>
              <p className="text-2xl font-bold text-temple-gold mt-1">
                {formatCurrency(overview?.stats?.totalDonations || 0)}
              </p>
              <p className="text-[10px] text-gray-400 mt-1">
                {overview?.stats?.donationsCount || 0} Contributions
              </p>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div>
            <h3 className="text-base font-bold text-gray-800 mb-3">Devotee Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link
                to="/sevas"
                className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-temple-gold hover:shadow transition text-center"
              >
                <span className="text-2xl mb-1 block">🙏</span>
                <span className="text-xs font-bold text-temple-maroon">Book Seva</span>
              </Link>
              <Link
                to="/darshan"
                className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-temple-gold hover:shadow transition text-center"
              >
                <span className="text-2xl mb-1 block">🕉️</span>
                <span className="text-xs font-bold text-temple-maroon">Darshan Guide</span>
              </Link>
              <Link
                to="/donate"
                className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-temple-gold hover:shadow transition text-center"
              >
                <span className="text-2xl mb-1 block">💰</span>
                <span className="text-xs font-bold text-temple-maroon">E-Hundi Offering</span>
              </Link>
              <Link
                to="/visit"
                className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-temple-gold hover:shadow transition text-center"
              >
                <span className="text-2xl mb-1 block">🗺️</span>
                <span className="text-xs font-bold text-temple-maroon">Temple Timings</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. PAYMENTS TAB */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-temple-maroon mb-4">Payment & Transaction History</h2>
          {payments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-gray-400 uppercase text-xs">
                    <th className="pb-3">Razorpay Order ID</th>
                    <th className="pb-3">Payment ID</th>
                    <th className="pb-3">Purpose / Service</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="py-3 font-mono text-xs font-medium text-gray-800">{p.orderId}</td>
                      <td className="py-3 font-mono text-xs text-temple-maroon">{p.paymentId || 'N/A'}</td>
                      <td className="py-3 font-medium">
                        {p.serviceName}
                        <span className="text-xs text-gray-400 block">{p.type}</span>
                      </td>
                      <td className="py-3 font-bold text-temple-gold">{formatCurrency(p.amount)}</td>
                      <td className="py-3">
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            p.status === 'CAPTURED'
                              ? 'bg-green-100 text-green-800'
                              : p.status === 'REFUNDED'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-gray-500">{formatDate(p.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8 text-sm">No payment records found.</p>
          )}
        </div>
      )}

      {/* 3. DONATIONS TAB */}
      {activeTab === 'donations' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-temple-maroon mb-4">Temple Donation Records</h2>
          {donations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-gray-400 uppercase text-xs">
                    <th className="pb-3">Receipt Number</th>
                    <th className="pb-3">Sacred Cause</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50">
                      <td className="py-3 font-mono font-bold text-temple-maroon">{d.receiptNumber}</td>
                      <td className="py-3 font-medium">{d.categoryName}</td>
                      <td className="py-3 font-bold text-temple-gold">{formatCurrency(d.amount)}</td>
                      <td className="py-3">
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-green-100 text-green-800">
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-gray-500">{formatDate(d.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8 text-sm">No donation records found.</p>
          )}
        </div>
      )}

      {/* 4. RECEIPTS TAB */}
      {activeTab === 'receipts' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-temple-maroon mb-4">Official Receipts & Passes</h2>
          {receipts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {receipts.map((r, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-gray-200 bg-gray-50/50 flex justify-between items-center"
                >
                  <div>
                    <span className="text-xs text-temple-gold font-bold uppercase">{r.type}</span>
                    <h4 className="font-bold text-gray-900 mt-0.5">{r.serviceName}</h4>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">Receipt: {r.receiptNumber}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(r.date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-temple-gold text-base">
                      {r.amount > 0 ? formatCurrency(r.amount) : 'Free'}
                    </p>
                    <button
                      onClick={() => window.print()}
                      className="mt-2 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
                    >
                      🖨️ Print
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8 text-sm">No receipts generated yet.</p>
          )}
        </div>
      )}

      {/* 5. PROFILE TAB */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 max-w-xl">
          <h2 className="text-lg font-bold text-temple-maroon mb-4">Devotee Profile Details</h2>

          {profileSuccess && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs rounded-xl">
              ✅ {profileSuccess}
            </div>
          )}

          <form onSubmit={handleProfileUpdate} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Registered Phone</label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
              />
              <span className="text-[10px] text-gray-400">Email is linked to account authentication.</span>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">City / Native Place</label>
              <input
                type="text"
                placeholder="e.g. Hyderabad / Secunderabad"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={updatingProfile}
              className="w-full py-2.5 bg-temple-maroon text-white font-semibold rounded-xl hover:bg-temple-maroon/90 transition"
            >
              {updatingProfile ? 'Saving Changes...' : 'Save Profile Details'}
            </button>
          </form>
        </div>
      )}

      {/* 6. NOTIFICATIONS TAB */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-3">
          <h2 className="text-lg font-bold text-temple-maroon mb-4">Temple Notices & Updates</h2>
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div key={n.id} className="p-4 bg-temple-ivory/50 rounded-xl border border-temple-gold/20">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-bold text-sm text-gray-900">{n.title}</h4>
                  <span className="text-[10px] text-gray-400">{formatDate(n.createdAt)}</span>
                </div>
                <p className="text-xs text-gray-600">{n.message}</p>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-center py-8 text-sm">No new notifications.</p>
          )}
        </div>
      )}
    </div>
  );
}
