import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { formatCurrency, getStatusColor, formatDate } from '../lib/utils';

type Tab =
  | 'dashboard'
  | 'bookings'
  | 'payments'
  | 'sevas'
  | 'schedules'
  | 'festivals'
  | 'announcements'
  | 'donations'
  | 'gallery'
  | 'audio'
  | 'faqs'
  | 'messages'
  | 'settings';

export default function Admin() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [dashboard, setDashboard] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [sevas, setSevas] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [gallerySubTab, setGallerySubTab] = useState<'photos' | 'videos'>('photos');
  const [mediaVideos, setMediaVideos] = useState<any[]>([]);
  const [newVideoModal, setNewVideoModal] = useState(false);
  const [newVideo, setNewVideo] = useState({
    title: '',
    titleTe: '',
    caption: '',
    captionTe: '',
    videoUrl: '',
    thumbnailUrl: '',
    sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/',
    category: 'DECORATIONS',
    sourceType: 'OFFICIAL_INSTAGRAM',
    duration: 60,
    isApproved: true,
  });
  const [mediaImages, setMediaImages] = useState<any[]>([]);
  const [mediaLogs, setMediaLogs] = useState<any>(null);
  const [audioTracks, setAudioTracks] = useState<any[]>([]);
  const [newAudioModal, setNewAudioModal] = useState(false);
  const [newAudio, setNewAudio] = useState({
    title: '',
    titleTe: '',
    description: '',
    audioUrl: '',
    fallbackAudioUrl: '',
    duration: 180,
    sourceType: 'TEMPLE_RECORDING',
    licenseStatus: 'VERIFIED',
    isApproved: true,
  });
  const [newMediaModal, setNewMediaModal] = useState(false);
  const [newMedia, setNewMedia] = useState({
    imageUrl: '',
    caption: '',
    captionTe: '',
    altText: '',
    category: 'TEMPLE',
    context: 'GALLERY',
    sourceType: 'TEMPLE_ADMIN_UPLOAD',
    licenseStatus: 'VERIFIED',
    isApproved: true,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    if (!isAdmin) navigate('/auth');
  }, [isAdmin, navigate]);

  useEffect(() => {
    setLoading(true);
    setActionSuccess('');

    if (tab === 'dashboard') {
      api
        .get('/admin/dashboard')
        .then((r) => {
          if (r.data.success) setDashboard(r.data.data);
        })
        .finally(() => setLoading(false));
    }
    if (tab === 'bookings') {
      const q = searchQuery ? `?search=${searchQuery}` : '';
      api
        .get(`/admin/bookings${q}`)
        .then((r) => {
          if (r.data.success) setBookings(r.data.data || []);
        })
        .finally(() => setLoading(false));
    }
    if (tab === 'payments') {
      const q = searchQuery ? `?search=${searchQuery}` : '';
      api
        .get(`/admin/payments${q}`)
        .then((r) => {
          if (r.data.success) setPayments(r.data.data || []);
        })
        .finally(() => setLoading(false));
    }
    if (tab === 'sevas') {
      api
        .get('/admin/sevas')
        .then((r) => {
          if (r.data.success) setSevas(r.data.data || []);
        })
        .finally(() => setLoading(false));
    }
    if (tab === 'donations') {
      api
        .get('/admin/donations')
        .then((r) => {
          if (r.data.success) setDonations(r.data.data || []);
        })
        .finally(() => setLoading(false));
    }
    if (tab === 'messages') {
      api
        .get('/admin/messages')
        .then((r) => {
          if (r.data.success) setMessages(r.data.data || []);
        })
        .finally(() => setLoading(false));
    }
    if (tab === 'gallery') {
      api
        .get('/media/admin/images')
        .then((r) => {
          if (r.data.success && r.data.data.items) setMediaImages(r.data.data.items);
        })
        .finally(() => setLoading(false));

      api
        .get('/media/admin/videos')
        .then((r) => {
          if (r.data.success) setMediaVideos(r.data.data || []);
        })
        .catch(() => {});

      api
        .get('/media/admin/logs')
        .then((r) => {
          if (r.data.success) setMediaLogs(r.data.data);
        })
        .catch(() => {});
    }

    if (tab === 'audio') {
      api
        .get('/media/admin/audio')
        .then((r) => {
          if (r.data.success) setAudioTracks(r.data.data || []);
        })
        .finally(() => setLoading(false));
    }
  }, [tab, searchQuery]);

  const handleApproveAudio = async (trackId: string, currentApproved: boolean) => {
    try {
      const res = await api.patch(`/media/admin/audio/${trackId}/approve`, {
        isApproved: !currentApproved,
      });
      if (res.data.success) {
        setActionSuccess(`Audio track approval status updated`);
        api.get('/media/admin/audio').then((r) => {
          if (r.data.success) setAudioTracks(r.data.data || []);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to update audio approval');
    }
  };

  const handleCreateAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAudio.title || !newAudio.audioUrl) {
      alert('Please provide Title and Audio URL');
      return;
    }
    try {
      const res = await api.post('/media/admin/audio', newAudio);
      if (res.data.success) {
        setActionSuccess('New audio track created and registered');
        setNewAudioModal(false);
        setNewAudio({
          title: '',
          titleTe: '',
          description: '',
          audioUrl: '',
          fallbackAudioUrl: '',
          duration: 180,
          sourceType: 'TEMPLE_RECORDING',
          licenseStatus: 'VERIFIED',
          isApproved: true,
        });
        api.get('/media/admin/audio').then((r) => {
          if (r.data.success) setAudioTracks(r.data.data || []);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to register audio');
    }
  };

  const handleDeleteAudio = async (trackId: string) => {
    if (!confirm('Are you sure you want to delete this audio track?')) return;
    try {
      const res = await api.delete(`/media/admin/audio/${trackId}`);
      if (res.data.success) {
        setActionSuccess('Audio track deleted successfully');
        api.get('/media/admin/audio').then((r) => {
          if (r.data.success) setAudioTracks(r.data.data || []);
        });
      }
    } catch {
      alert('Failed to delete audio track');
    }
  };

  const handleApproveImage = async (imageId: string, currentApproved: boolean) => {
    try {
      const res = await api.patch(`/media/admin/images/${imageId}/approve`, {
        isApproved: !currentApproved,
      });
      if (res.data.success) {
        setActionSuccess(`Image approval status updated`);
        api.get('/media/admin/images').then((r) => {
          if (r.data.success && r.data.data.items) setMediaImages(r.data.data.items);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to update approval');
    }
  };

  const handleCreateMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedia.imageUrl) {
      alert('Please provide an Image URL');
      return;
    }
    try {
      const res = await api.post('/media/admin/images', newMedia);
      if (res.data.success) {
        setActionSuccess('New media asset created and verified');
        setNewMediaModal(false);
        setNewMedia({
          imageUrl: '',
          caption: '',
          captionTe: '',
          altText: '',
          category: 'TEMPLE',
          context: 'GALLERY',
          sourceType: 'TEMPLE_ADMIN_UPLOAD',
          licenseStatus: 'VERIFIED',
          isApproved: true,
        });
        api.get('/media/admin/images').then((r) => {
          if (r.data.success && r.data.data.items) setMediaImages(r.data.data.items);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to save media');
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm('Are you sure you want to delete this media asset?')) return;
    try {
      const res = await api.delete(`/media/admin/images/${imageId}`);
      if (res.data.success) {
        setActionSuccess('Image deleted successfully');
        api.get('/media/admin/images').then((r) => {
          if (r.data.success && r.data.data.items) setMediaImages(r.data.data.items);
        });
      }
    } catch (err: any) {
      alert('Failed to delete image');
    }
  };

  const handleApproveVideo = async (videoId: string, currentApproved: boolean) => {
    try {
      const res = await api.patch(`/media/admin/videos/${videoId}/approve`, {
        isApproved: !currentApproved,
      });
      if (res.data.success) {
        setActionSuccess('Video approval status updated');
        api.get('/media/admin/videos').then((r) => {
          if (r.data.success) setMediaVideos(r.data.data || []);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to update video approval');
    }
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideo.title || !newVideo.videoUrl) {
      alert('Please provide Title and Video URL');
      return;
    }
    try {
      const res = await api.post('/media/admin/videos', newVideo);
      if (res.data.success) {
        setActionSuccess('New devotional video / reel registered');
        setNewVideoModal(false);
        setNewVideo({
          title: '',
          titleTe: '',
          caption: '',
          captionTe: '',
          videoUrl: '',
          thumbnailUrl: '',
          sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/',
          category: 'DECORATIONS',
          sourceType: 'OFFICIAL_INSTAGRAM',
          duration: 60,
          isApproved: true,
        });
        api.get('/media/admin/videos').then((r) => {
          if (r.data.success) setMediaVideos(r.data.data || []);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to save video');
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return;
    try {
      const res = await api.delete(`/media/admin/videos/${videoId}`);
      if (res.data.success) {
        setActionSuccess('Video deleted successfully');
        api.get('/media/admin/videos').then((r) => {
          if (r.data.success) setMediaVideos(r.data.data || []);
        });
      }
    } catch (err: any) {
      alert('Failed to delete video');
    }
  };

  const handleRefund = async (paymentId: string) => {
    const reason = prompt('Please enter a reason for the refund:');
    if (!reason) return;

    try {
      const res = await api.post(`/payments/${paymentId}/refund`, { reason });
      if (res.data.success) {
        setActionSuccess('Refund processed successfully via Razorpay');
        api.get('/admin/payments').then((r) => {
          if (r.data.success) setPayments(r.data.data || []);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Refund processing failed');
    }
  };

  const handleCheckIn = async (bookingId: string) => {
    try {
      const res = await api.patch(`/admin/bookings/${bookingId}/status`, {
        checkInStatus: 'CHECKED_IN',
      });
      if (res.data.success) {
        setActionSuccess(`Devotee checked in for ${bookingId}`);
        api.get('/admin/bookings').then((r) => {
          if (r.data.success) setBookings(r.data.data || []);
        });
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Check-in failed');
    }
  };

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: '📊' },
    { key: 'bookings', label: 'Bookings', icon: '📋' },
    { key: 'payments', label: 'Razorpay Payments', icon: '💳' },
    { key: 'donations', label: 'Donations', icon: '💰' },
    { key: 'gallery', label: 'Media & Gallery Center', icon: '🖼️' },
    { key: 'audio', label: 'Devotional Audio Center', icon: '🎵' },
    { key: 'sevas', label: 'Sevas Catalog', icon: '🙏' },
    { key: 'schedules', label: 'Schedules', icon: '🕐' },
    { key: 'festivals', label: 'Festivals', icon: '🎉' },
    { key: 'announcements', label: 'Announcements', icon: '📢' },
    { key: 'messages', label: 'Messages', icon: '✉️' },
    { key: 'settings', label: 'Temple Settings', icon: '⚙️' },
  ];

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-56 lg:w-64 bg-gray-900 text-white min-h-screen shrink-0 hidden md:block">
          <div className="p-4 border-b border-gray-800">
            <h2 className="font-bold text-lg text-temple-gold">Temple Administration</h2>
            <p className="text-xs text-gray-400 mt-1">{user?.name} ({user?.role})</p>
          </div>
          <nav className="p-2 space-y-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  setTab(t.key);
                  setSearchQuery('');
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center gap-2.5 transition ${
                  tab === t.key
                    ? 'bg-temple-maroon text-white font-semibold shadow'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 capitalize">
                {tabs.find((t) => t.key === tab)?.label || 'Administration'}
              </h1>
              <p className="text-sm text-gray-500">Sri Ranganatha Swamy Temple Portal Management</p>
            </div>
            <div className="flex items-center gap-3">
              {tab === 'bookings' && (
                <a
                  href="/api/admin/reports/bookings-csv"
                  download
                  className="px-4 py-2 bg-temple-maroon text-white text-sm font-medium rounded-lg hover:bg-temple-maroon/90 transition shadow-sm flex items-center gap-2"
                >
                  📥 Export Bookings CSV
                </a>
              )}
              {tab === 'payments' && (
                <a
                  href="/api/admin/reports/payments-csv"
                  download
                  className="px-4 py-2 bg-temple-maroon text-white text-sm font-medium rounded-lg hover:bg-temple-maroon/90 transition shadow-sm flex items-center gap-2"
                >
                  📥 Export Payments CSV
                </a>
              )}
              <button
                onClick={() => navigate('/')}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition"
              >
                Back to Site
              </button>
            </div>
          </div>

          {actionSuccess && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl">
              ✅ {actionSuccess}
            </div>
          )}

          {/* 1. DASHBOARD TAB */}
          {tab === 'dashboard' && dashboard && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-400 font-medium uppercase">Total Bookings</p>
                  <p className="text-3xl font-bold text-temple-maroon mt-1">{dashboard.totalBookings || 0}</p>
                  <p className="text-xs text-gray-400 mt-2">Today: {dashboard.todayBookings || 0}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-400 font-medium uppercase">Total Hundi / Donations</p>
                  <p className="text-3xl font-bold text-temple-gold mt-1">
                    {formatCurrency(dashboard.totalDonations || 0)}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">{dashboard.donationCount || 0} donations received</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-400 font-medium uppercase">Active Sevas</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">{dashboard.activeSevas || 0}</p>
                  <p className="text-xs text-gray-400 mt-2">Catalog services</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <p className="text-xs text-gray-400 font-medium uppercase">Devotee Inquiries</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">{dashboard.unreadMessages || 0}</p>
                  <p className="text-xs text-gray-400 mt-2">New messages pending</p>
                </div>
              </div>

              {/* Recent Bookings Stream */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <h3 className="font-bold text-gray-800 text-lg mb-4">Recent Devotee Bookings</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-gray-400 uppercase text-xs">
                        <th className="pb-3">Booking ID</th>
                        <th className="pb-3">Seva</th>
                        <th className="pb-3">Devotee</th>
                        <th className="pb-3">Date</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Booking Status</th>
                        <th className="pb-3">Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(dashboard.recentBookings || []).map((b: any) => (
                        <tr key={b.id} className="hover:bg-gray-50">
                          <td className="py-3 font-mono font-medium text-temple-maroon">{b.bookingId}</td>
                          <td className="py-3">{b.sevaName}</td>
                          <td className="py-3">{b.devoteeName}</td>
                          <td className="py-3">{b.date}</td>
                          <td className="py-3 font-semibold">{b.totalAmount > 0 ? formatCurrency(b.totalAmount) : 'Free'}</td>
                          <td className="py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(b.status)}`}>
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3">
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                b.paymentStatus === 'PAID'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {b.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. BOOKINGS TAB */}
          {tab === 'bookings' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Search by Booking ID, Devotee Name, Phone, or Email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-temple-gold outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-gray-400 uppercase text-xs">
                      <th className="pb-3">Booking ID</th>
                      <th className="pb-3">Devotee</th>
                      <th className="pb-3">Seva & Date</th>
                      <th className="pb-3">Devotees</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Payment ID</th>
                      <th className="pb-3">Check-In</th>
                      <th className="pb-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-gray-50">
                        <td className="py-3">
                          <span className="font-mono font-bold text-temple-maroon">{b.bookingId}</span>
                        </td>
                        <td className="py-3">
                          <p className="font-medium text-gray-900">{b.devoteeName}</p>
                          <p className="text-xs text-gray-400">{b.devoteePhone}</p>
                        </td>
                        <td className="py-3">
                          <p className="font-medium">{b.sevaName}</p>
                          <p className="text-xs text-gray-400">
                            {b.date} • {b.startTime || 'Scheduled'}
                          </p>
                        </td>
                        <td className="py-3">{b.numDevotees}</td>
                        <td className="py-3 font-semibold">
                          {b.totalAmount > 0 ? formatCurrency(b.totalAmount) : 'Free'}
                        </td>
                        <td className="py-3 font-mono text-xs text-gray-500">
                          {b.razorpayPaymentId || 'N/A'}
                        </td>
                        <td className="py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              b.checkInStatus === 'CHECKED_IN'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {b.checkInStatus}
                          </span>
                        </td>
                        <td className="py-3">
                          {b.checkInStatus !== 'CHECKED_IN' && b.status === 'CONFIRMED' && (
                            <button
                              onClick={() => handleCheckIn(b.id)}
                              className="px-2.5 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 transition"
                            >
                              Check In
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. RAZORPAY PAYMENTS TAB */}
          {tab === 'payments' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Search by Razorpay Order ID or Payment ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-temple-gold outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-gray-400 uppercase text-xs">
                      <th className="pb-3">Razorpay Order ID</th>
                      <th className="pb-3">Payment ID</th>
                      <th className="pb-3">Payer</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Sign Verified</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="py-3 font-mono font-medium text-xs text-gray-800">{p.orderId}</td>
                        <td className="py-3 font-mono text-xs text-temple-maroon">{p.paymentId || 'Pending'}</td>
                        <td className="py-3">
                          <p className="font-medium text-gray-900">{p.devoteeName || p.donorName}</p>
                          <p className="text-xs text-gray-400">{p.bookingId || p.donationReceipt || ''}</p>
                        </td>
                        <td className="py-3 font-bold text-temple-gold">{formatCurrency(p.amount)}</td>
                        <td className="py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              p.status === 'CAPTURED'
                                ? 'bg-green-100 text-green-800'
                                : p.status === 'REFUNDED'
                                ? 'bg-purple-100 text-purple-800'
                                : p.status === 'FAILED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded ${
                              p.signatureVerified ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            {p.signatureVerified ? 'HMAC Valid' : 'Unverified'}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-gray-500">{p.createdAt ? formatDate(p.createdAt) : ''}</td>
                        <td className="py-3">
                          {p.status === 'CAPTURED' && p.refundStatus !== 'PROCESSED' && (
                            <button
                              onClick={() => handleRefund(p.id)}
                              className="px-2.5 py-1 bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 rounded text-xs transition"
                            >
                              Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. DONATIONS TAB */}
          {tab === 'donations' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-gray-400 uppercase text-xs">
                      <th className="pb-3">Receipt No</th>
                      <th className="pb-3">Donor Name</th>
                      <th className="pb-3">Phone</th>
                      <th className="pb-3">Cause / Category</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {donations.map((d) => (
                      <tr key={d.id} className="hover:bg-gray-50">
                        <td className="py-3 font-mono font-bold text-temple-maroon">{d.receiptNumber}</td>
                        <td className="py-3 font-medium text-gray-900">{d.donorName}</td>
                        <td className="py-3 text-xs text-gray-500">{d.donorPhone}</td>
                        <td className="py-3">{d.categoryName}</td>
                        <td className="py-3 font-bold text-temple-gold">{formatCurrency(d.amount)}</td>
                        <td className="py-3">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-800">
                            {d.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-gray-500">{d.createdAt ? formatDate(d.createdAt) : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4b. MEDIA & GALLERY CENTER TAB */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              {/* Media Telemetry & Status Overview */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Approved Photos</span>
                  <div className="text-2xl font-bold text-emerald-700 mt-1">
                    {mediaImages.filter(img => img.isApproved).length} <span className="text-xs text-gray-500 font-normal">Active Publicly</span>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Devotional Videos</span>
                  <div className="text-2xl font-bold text-temple-maroon mt-1">
                    {mediaVideos.length} <span className="text-xs text-gray-500 font-normal">Reels & Clips</span>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending Review</span>
                  <div className="text-2xl font-bold text-amber-600 mt-1">
                    {mediaImages.filter(img => !img.isApproved).length + mediaVideos.filter(v => !v.isApproved).length}{' '}
                    <span className="text-xs text-gray-500 font-normal">Hidden</span>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Asset Failures</span>
                  <div className="text-2xl font-bold text-stone-800 mt-1">
                    {mediaLogs?.totalFailures || 0} <span className="text-xs text-gray-500 font-normal">Telemetry</span>
                  </div>
                </div>
              </div>

              {/* Subtab navigation */}
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setGallerySubTab('photos')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                      gallerySubTab === 'photos'
                        ? 'bg-temple-maroon text-amber-100 shadow'
                        : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                    }`}
                  >
                    📷 Devotional Photos ({mediaImages.length})
                  </button>
                  <button
                    onClick={() => setGallerySubTab('videos')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                      gallerySubTab === 'videos'
                        ? 'bg-temple-maroon text-amber-100 shadow'
                        : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
                    }`}
                  >
                    🎬 Devotional Videos & Reels ({mediaVideos.length})
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {gallerySubTab === 'photos' ? (
                    <button
                      onClick={() => setNewMediaModal(true)}
                      className="px-4 py-2 bg-temple-maroon text-amber-100 font-semibold rounded-xl hover:bg-amber-950 transition shadow text-sm whitespace-nowrap"
                    >
                      + Add New Photo
                    </button>
                  ) : (
                    <button
                      onClick={() => setNewVideoModal(true)}
                      className="px-4 py-2 bg-temple-maroon text-amber-100 font-semibold rounded-xl hover:bg-amber-950 transition shadow text-sm whitespace-nowrap"
                    >
                      + Register Video / Reel
                    </button>
                  )}
                </div>
              </div>

              {/* Action Bar banner */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-amber-50/70 p-4 rounded-2xl border border-amber-200">
                <div>
                  <h3 className="font-serif font-bold text-temple-maroon text-base">
                    Official Instagram & Temple Media: @sriranganadhaswamytemple
                  </h3>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Strict publication policy: Only approved assets with verified source attribution appear in public portal sections.
                  </p>
                </div>
                <a
                  href="https://www.instagram.com/sriranganadhaswamytemple/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold px-3 py-1.5 bg-white text-amber-900 border border-amber-300 rounded-lg hover:bg-amber-100/60 shadow-sm"
                >
                  View Official Instagram ↗
                </a>
              </div>

              {/* PHOTOS SUBTAB */}
              {gallerySubTab === 'photos' && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b text-gray-400 uppercase text-xs">
                          <th className="pb-3">Preview</th>
                          <th className="pb-3">Title / Captions</th>
                          <th className="pb-3">Category & Context</th>
                          <th className="pb-3">Source & License</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {mediaImages.map((img) => (
                          <tr key={img._id || img.id} className="hover:bg-gray-50">
                            <td className="py-3">
                              <img
                                src={img.thumbnailUrl || img.imageUrl}
                                alt={img.altText}
                                className="w-16 h-12 object-cover rounded-lg border border-gray-200"
                                onError={(e: any) => {
                                  e.target.src =
                                    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="48" fill="%23eee"><rect width="64" height="48"/><text x="10" y="28" font-size="10" fill="%23999">Placeholder</text></svg>';
                                }}
                              />
                            </td>
                            <td className="py-3">
                              <p className="font-semibold text-gray-900 line-clamp-1">{img.caption || 'Temple Photograph'}</p>
                              {img.captionTe && <p className="text-xs text-amber-800 font-telugu line-clamp-1">{img.captionTe}</p>}
                              <p className="text-[11px] text-gray-400 truncate max-w-xs mt-0.5">{img.imageUrl}</p>
                            </td>
                            <td className="py-3">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700 block w-fit">
                                {img.category}
                              </span>
                              <span className="text-[10px] text-gray-400 mt-0.5 block">{img.context}</span>
                            </td>
                            <td className="py-3 text-xs">
                              <p className="text-gray-700 font-medium">{img.sourceType}</p>
                              <p className="text-emerald-700 font-mono text-[11px]">{img.licenseStatus}</p>
                            </td>
                            <td className="py-3">
                              <span
                                className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                                  img.isApproved
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {img.isApproved ? 'APPROVED' : 'PENDING REVIEW'}
                              </span>
                            </td>
                            <td className="py-3 text-right space-x-2">
                              <button
                                onClick={() => handleApproveImage(img._id || img.id, img.isApproved)}
                                className={`px-3 py-1 rounded text-xs font-medium transition ${
                                  img.isApproved
                                    ? 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                }`}
                              >
                                {img.isApproved ? 'Revoke Approval' : 'Approve Media'}
                              </button>
                              <button
                                onClick={() => handleDeleteImage(img._id || img.id)}
                                className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {mediaImages.length === 0 && (
                      <p className="text-center text-gray-400 py-8">No photo media registered yet.</p>
                    )}
                  </div>
                </div>
              )}

              {/* VIDEOS SUBTAB */}
              {gallerySubTab === 'videos' && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b text-gray-400 uppercase text-xs">
                          <th className="pb-3">Thumbnail</th>
                          <th className="pb-3">Title / Description</th>
                          <th className="pb-3">Category & Source</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {mediaVideos.map((v) => (
                          <tr key={v._id || v.id} className="hover:bg-gray-50">
                            <td className="py-3">
                              <div className="relative w-20 h-14 rounded-lg overflow-hidden border border-gray-200 bg-stone-900 flex items-center justify-center">
                                {v.thumbnailUrl ? (
                                  <img
                                    src={v.thumbnailUrl}
                                    alt={v.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-amber-400 text-xl">▶</span>
                                )}
                              </div>
                            </td>
                            <td className="py-3">
                              <p className="font-semibold text-gray-900 line-clamp-1">{v.title}</p>
                              {v.titleTe && <p className="text-xs text-amber-800 font-telugu line-clamp-1">{v.titleTe}</p>}
                              {v.caption && <p className="text-xs text-stone-500 line-clamp-1 mt-0.5">{v.caption}</p>}
                              <a
                                href={v.sourceUrl || 'https://www.instagram.com/sriranganadhaswamytemple/'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-temple-maroon hover:underline block mt-0.5"
                              >
                                View Instagram Source ↗
                              </a>
                            </td>
                            <td className="py-3">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700 block w-fit">
                                {v.category}
                              </span>
                              <span className="text-[10px] text-gray-400 mt-0.5 block">{v.sourceType}</span>
                            </td>
                            <td className="py-3">
                              <span
                                className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                                  v.isApproved
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {v.isApproved ? 'APPROVED' : 'PENDING REVIEW'}
                              </span>
                            </td>
                            <td className="py-3 text-right space-x-2">
                              <button
                                onClick={() => handleApproveVideo(v._id || v.id, v.isApproved)}
                                className={`px-3 py-1 rounded text-xs font-medium transition ${
                                  v.isApproved
                                    ? 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                }`}
                              >
                                {v.isApproved ? 'Revoke Approval' : 'Approve Video'}
                              </button>
                              <button
                                onClick={() => handleDeleteVideo(v._id || v.id)}
                                className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {mediaVideos.length === 0 && (
                      <p className="text-center text-gray-400 py-8">No devotional videos registered yet.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Telemetry Logs Drawer */}
              {mediaLogs?.recentLogs && mediaLogs.recentLogs.length > 0 && (
                <div className="bg-stone-900 text-white rounded-2xl p-6 shadow-xl border border-stone-800">
                  <h4 className="text-sm font-mono font-bold text-amber-400 uppercase tracking-wider mb-2">
                    Recent Asset Failure Telemetry ({mediaLogs.recentLogs.length} events)
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto text-xs font-mono">
                    {mediaLogs.recentLogs.slice(0, 10).map((log: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded bg-stone-800/80 border border-stone-700">
                        <span className="text-red-400">[{log.assetType}] {log.failureType}</span>
                        <span className="text-stone-300 truncate max-w-sm">{log.url}</span>
                        <span className="text-stone-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Media Modal */}
              {newMediaModal && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-200">
                    <h3 className="text-xl font-serif font-bold text-temple-maroon mb-4">
                      Add New Devotional Photo Asset
                    </h3>
                    <form onSubmit={handleCreateMedia} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Image URL *</label>
                        <input
                          type="url"
                          required
                          placeholder="https://... or /assets/temple_photo.jpg"
                          value={newMedia.imageUrl}
                          onChange={e => setNewMedia({ ...newMedia, imageUrl: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-temple-maroon"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">Category</label>
                          <select
                            value={newMedia.category}
                            onChange={e => setNewMedia({ ...newMedia, category: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="TEMPLE">Temple & Gopuram</option>
                            <option value="DEITY">Deity & Sanctum</option>
                            <option value="DAILY_POOJA">Daily Pooja</option>
                            <option value="ARCHANA">Archana</option>
                            <option value="SEVAS">Sevas</option>
                            <option value="FESTIVALS">Festivals</option>
                            <option value="DECORATIONS">Decorations</option>
                            <option value="DEVOTEES">Devotees</option>
                            <option value="TEMPLE_EVENTS">Temple Events</option>
                            <option value="HISTORICAL">Historical</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">Context</label>
                          <select
                            value={newMedia.context}
                            onChange={e => setNewMedia({ ...newMedia, context: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="HERO">Hero Banner</option>
                            <option value="ARCHANA">Archana Spotlight</option>
                            <option value="SUPRABHATHAM">Suprabhatham</option>
                            <option value="EKANTHA">Ekantha Seva</option>
                            <option value="ABHISHEKAM">Abhishekam</option>
                            <option value="KALYANOTSAVAM">Kalyanotsavam</option>
                            <option value="FESTIVAL">Festival Banner</option>
                            <option value="GALLERY">Gallery</option>
                            <option value="DONATION">Donation</option>
                            <option value="VISIT">Visit / Route</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Caption (English)</label>
                        <input
                          type="text"
                          placeholder="e.g. Sanctum Mandapam with brass deepams"
                          value={newMedia.caption}
                          onChange={e => setNewMedia({ ...newMedia, caption: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Caption (Telugu)</label>
                        <input
                          type="text"
                          placeholder="e.g. గర్భగుడి మండపం & దీపారాధన"
                          value={newMedia.captionTe}
                          onChange={e => setNewMedia({ ...newMedia, captionTe: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-telugu"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">Source Type</label>
                          <select
                            value={newMedia.sourceType}
                            onChange={e => setNewMedia({ ...newMedia, sourceType: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="OFFICIAL_INSTAGRAM">Official Instagram</option>
                            <option value="TEMPLE_ADMIN_UPLOAD">Temple Admin Upload</option>
                            <option value="OFFICIAL_TEMPLE">Official Temple Photo</option>
                            <option value="LICENSED_THIRD_PARTY">Licensed Third Party</option>
                            <option value="APPROVED_ILLUSTRATION">Approved Illustration</option>
                            <option value="PLACEHOLDER">Placeholder</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">License Status</label>
                          <select
                            value={newMedia.licenseStatus}
                            onChange={e => setNewMedia({ ...newMedia, licenseStatus: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="VERIFIED">Verified License</option>
                            <option value="PENDING">Pending Check</option>
                            <option value="NOT_REQUIRED">Not Required</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <input
                          type="checkbox"
                          id="autoApprove"
                          checked={newMedia.isApproved}
                          onChange={e => setNewMedia({ ...newMedia, isApproved: e.target.checked })}
                          className="rounded text-temple-maroon focus:ring-temple-maroon"
                        />
                        <label htmlFor="autoApprove" className="text-xs text-stone-700 font-medium">
                          Mark as Approved for Public Production Display immediately
                        </label>
                      </div>
                      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => setNewMediaModal(false)}
                          className="px-4 py-2 border border-gray-300 rounded-xl text-stone-600 text-sm hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-temple-maroon text-white font-semibold rounded-xl text-sm hover:bg-amber-950 shadow"
                        >
                          Save & Verify Asset
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Add Video Modal */}
              {newVideoModal && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-200">
                    <h3 className="text-xl font-serif font-bold text-temple-maroon mb-4">
                      Register Official Video / Reel
                    </h3>
                    <form onSubmit={handleCreateVideo} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Video Title (English) *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Temple Deepotsavam Celebrations"
                          value={newVideo.title}
                          onChange={e => setNewVideo({ ...newVideo, title: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Video Title (Telugu)</label>
                        <input
                          type="text"
                          placeholder="e.g. దివ్య దీపోత్సవం సంబరాలు"
                          value={newVideo.titleTe}
                          onChange={e => setNewVideo({ ...newVideo, titleTe: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-telugu"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Video / Stream URL (.mp4 or embed) *</label>
                        <input
                          type="url"
                          required
                          placeholder="https://.../video.mp4"
                          value={newVideo.videoUrl}
                          onChange={e => setNewVideo({ ...newVideo, videoUrl: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Thumbnail Image URL</label>
                        <input
                          type="url"
                          placeholder="https://.../thumbnail.jpg"
                          value={newVideo.thumbnailUrl}
                          onChange={e => setNewVideo({ ...newVideo, thumbnailUrl: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">Source Post / Reel Link</label>
                        <input
                          type="url"
                          placeholder="https://www.instagram.com/sriranganadhaswamytemple/..."
                          value={newVideo.sourceUrl}
                          onChange={e => setNewVideo({ ...newVideo, sourceUrl: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">Category</label>
                          <select
                            value={newVideo.category}
                            onChange={e => setNewVideo({ ...newVideo, category: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="DECORATIONS">Decorations & Deepotsavam</option>
                            <option value="FESTIVALS">Festivals</option>
                            <option value="TEMPLE_EVENTS">Temple Events</option>
                            <option value="DAILY_POOJA">Daily Pooja</option>
                            <option value="SEVAS">Sevas</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">Source Type</label>
                          <select
                            value={newVideo.sourceType}
                            onChange={e => setNewVideo({ ...newVideo, sourceType: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="OFFICIAL_INSTAGRAM">Official Instagram</option>
                            <option value="TEMPLE_ADMIN_UPLOAD">Temple Admin Upload</option>
                            <option value="OFFICIAL_DEVOTIONAL">Official Devotional</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <input
                          type="checkbox"
                          id="autoApproveVideo"
                          checked={newVideo.isApproved}
                          onChange={e => setNewVideo({ ...newVideo, isApproved: e.target.checked })}
                          className="rounded text-temple-maroon focus:ring-temple-maroon"
                        />
                        <label htmlFor="autoApproveVideo" className="text-xs text-stone-700 font-medium">
                          Approve video for public viewing immediately
                        </label>
                      </div>
                      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => setNewVideoModal(false)}
                          className="px-4 py-2 border border-gray-300 rounded-xl text-stone-600 text-sm hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-temple-maroon text-white font-semibold rounded-xl text-sm hover:bg-amber-950 shadow"
                        >
                          Register Video
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DEVOTIONAL AUDIO TAB */}
          {tab === 'audio' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div>
                  <h3 className="text-lg font-bold text-temple-maroon flex items-center gap-2">
                    <span>🎵</span> Temple Sacred Audio & Chants
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    Manage devotional tracks, background chants (e.g. "Om Namo Venkatesaya"), and verified temple recordings.
                  </p>
                </div>
                <button
                  onClick={() => setNewAudioModal(true)}
                  className="px-4 py-2.5 bg-temple-maroon text-white font-semibold text-sm rounded-xl hover:bg-amber-950 transition shadow-sm flex items-center gap-2"
                >
                  <span>➕</span> Register Sacred Track
                </button>
              </div>

              {/* Audio Tracks Table */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase text-xs">
                        <th className="py-3.5 px-4 font-semibold">Devotional Track</th>
                        <th className="py-3.5 px-4 font-semibold">Audio Preview</th>
                        <th className="py-3.5 px-4 font-semibold">Source & License</th>
                        <th className="py-3.5 px-4 font-semibold">Public Status</th>
                        <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {audioTracks.map((t) => (
                        <tr key={t.id || t._id} className="hover:bg-stone-50/70 transition">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-stone-900">{t.title}</div>
                            {t.titleTe && <div className="text-xs text-amber-800 font-telugu">{t.titleTe}</div>}
                            {t.description && (
                              <div className="text-xs text-stone-500 line-clamp-1 mt-0.5">{t.description}</div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {t.audioUrl ? (
                              <audio
                                controls
                                preload="none"
                                src={t.audioUrl}
                                className="h-8 max-w-[220px]"
                              />
                            ) : (
                              <span className="text-xs text-stone-400 italic">Synthesized Web Audio</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-xs font-semibold text-stone-700">{t.sourceType}</div>
                            <span
                              className={`inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                t.licenseStatus === 'VERIFIED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {t.licenseStatus}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold ${
                                t.isApproved
                                  ? 'bg-green-100 text-green-800 border border-green-200'
                                  : 'bg-stone-100 text-stone-600 border border-stone-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${t.isApproved ? 'bg-green-600' : 'bg-stone-400'}`} />
                              {t.isApproved ? 'Approved Public' : 'Hidden / Unapproved'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              onClick={() => handleApproveAudio(t.id || t._id, t.isApproved)}
                              className={`px-3 py-1 text-xs font-semibold rounded-lg border transition ${
                                t.isApproved
                                  ? 'border-amber-300 text-amber-800 hover:bg-amber-50'
                                  : 'border-green-300 text-green-800 hover:bg-green-50'
                              }`}
                            >
                              {t.isApproved ? 'Revoke Approval' : 'Approve for Public'}
                            </button>
                            <button
                              onClick={() => handleDeleteAudio(t.id || t._id)}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-red-200 text-red-700 hover:bg-red-50 transition"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                      {audioTracks.length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center py-10 text-stone-400 text-sm">
                            No custom audio tracks found. The temple portal will use default sacred tanpura & temple chant audio.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Audio Modal */}
              {newAudioModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-amber-200 space-y-4">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                      <h3 className="font-bold text-lg text-temple-maroon flex items-center gap-2">
                        <span>🎵</span> Register Sacred Audio Track
                      </h3>
                      <button
                        onClick={() => setNewAudioModal(false)}
                        className="text-stone-400 hover:text-stone-600 text-xl font-bold"
                      >
                        ×
                      </button>
                    </div>

                    <form onSubmit={handleCreateAudio} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Track Title (English) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Om Namo Venkatesaya (Devotional Chant)"
                          value={newAudio.title}
                          onChange={(e) => setNewAudio({ ...newAudio, title: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Track Title (Telugu)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. ఓం నమో వేంకటేశాయ భక్తి స్తోత్రం"
                          value={newAudio.titleTe}
                          onChange={(e) => setNewAudio({ ...newAudio, titleTe: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-telugu"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Audio Stream / File URL (.mp3 / .ogg / .wav) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="url"
                          required
                          placeholder="https://.../om-namo-venkatesaya.mp3"
                          value={newAudio.audioUrl}
                          onChange={(e) => setNewAudio({ ...newAudio, audioUrl: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Fallback Audio URL (Optional)
                        </label>
                        <input
                          type="url"
                          placeholder="https://.../om-namo-venkatesaya-fallback.mp3"
                          value={newAudio.fallbackAudioUrl}
                          onChange={(e) => setNewAudio({ ...newAudio, fallbackAudioUrl: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700 mb-1">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Traditional temple chant invoke Lord Venkateswara..."
                          value={newAudio.description}
                          onChange={(e) => setNewAudio({ ...newAudio, description: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">Source Type</label>
                          <select
                            value={newAudio.sourceType}
                            onChange={(e) => setNewAudio({ ...newAudio, sourceType: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="TEMPLE_RECORDING">Temple Recording</option>
                            <option value="OFFICIAL_DEVOTIONAL">Official Devotional</option>
                            <option value="PUBLIC_DOMAIN">Public Domain / Traditional</option>
                            <option value="LICENSED">Licensed Devotional</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-700 mb-1">License Status</label>
                          <select
                            value={newAudio.licenseStatus}
                            onChange={(e) => setNewAudio({ ...newAudio, licenseStatus: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm"
                          >
                            <option value="VERIFIED">Verified License</option>
                            <option value="PENDING">Pending Check</option>
                            <option value="NOT_REQUIRED">Traditional / Not Required</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2">
                        <input
                          type="checkbox"
                          id="autoApproveAudio"
                          checked={newAudio.isApproved}
                          onChange={(e) => setNewAudio({ ...newAudio, isApproved: e.target.checked })}
                          className="rounded text-temple-maroon focus:ring-temple-maroon"
                        />
                        <label htmlFor="autoApproveAudio" className="text-xs text-stone-700 font-medium">
                          Approve track for public playback immediately
                        </label>
                      </div>
                      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => setNewAudioModal(false)}
                          className="px-4 py-2 border border-gray-300 rounded-xl text-stone-600 text-sm hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-temple-maroon text-white font-semibold rounded-xl text-sm hover:bg-amber-950 shadow"
                        >
                          Register Track
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. SEVAS TAB */}
          {tab === 'sevas' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-gray-400 uppercase text-xs">
                      <th className="pb-3">Seva Name</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Payment Mode</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Capacity</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {sevas.map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="py-3 font-bold text-temple-maroon">{s.name}</td>
                        <td className="py-3 text-xs">{s.category}</td>
                        <td className="py-3">
                          <span className="text-xs px-2 py-0.5 rounded bg-temple-ivory text-temple-maroon border border-temple-gold/20 font-semibold">
                            {s.paymentMode || (s.price > 0 ? 'PAID' : 'FREE')}
                          </span>
                        </td>
                        <td className="py-3 font-semibold">{s.price > 0 ? formatCurrency(s.price) : 'Free'}</td>
                        <td className="py-3">{s.capacity} devotees</td>
                        <td className="py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              s.isPublished ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {s.isPublished ? 'Active' : 'Unpublished'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. MESSAGES TAB */}
          {tab === 'messages' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
              {messages.map((m) => (
                <div key={m.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-bold text-gray-900">{m.subject}</h4>
                    <span className="text-xs text-gray-400">{m.createdAt ? formatDate(m.createdAt) : ''}</span>
                  </div>
                  <p className="text-sm text-gray-700">{m.message}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    From: {m.name} ({m.phone}) {m.email ? `• ${m.email}` : ''}
                  </p>
                </div>
              ))}
              {messages.length === 0 && <p className="text-gray-400 text-sm">No messages received yet.</p>}
            </div>
          )}

          {/* 7. SETTINGS / OTHER TABS */}
          {['schedules', 'festivals', 'announcements', 'settings'].includes(tab) && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center py-12">
              <span className="text-4xl mb-3 block">⚙️</span>
              <h3 className="font-bold text-gray-800 text-lg">Temple Configuration Module</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
                Administrative settings and schedules can be adjusted here. All changes are securely audit-logged.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}