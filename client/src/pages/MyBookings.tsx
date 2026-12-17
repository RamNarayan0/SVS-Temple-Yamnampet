import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { formatCurrency, formatTime, getStatusColor, formatDate } from '../lib/utils';

type BookingTab = 'upcoming' | 'past' | 'cancelled' | 'all';

export default function MyBookings() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get('tab') as BookingTab) || 'upcoming';
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [selectedQrPass, setSelectedQrPass] = useState<any | null>(null);
  const [cancelModalBooking, setCancelModalBooking] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth?redirect=/my-bookings');
    }
  }, [isAuthenticated, navigate]);

  const loadBookings = () => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('tab', activeTab);
    if (searchQuery) params.set('search', searchQuery);
    if (dateRange && dateRange !== 'all') params.set('dateRange', dateRange);

    api
      .get(`/me/bookings?${params.toString()}`)
      .then((res) => {
        if (res.data.success) {
          setBookings(res.data.data || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadBookings();
    }
  }, [activeTab, searchQuery, dateRange, isAuthenticated]);

  const handleTabChange = (tab: BookingTab) => {
    setSearchParams({ tab });
  };

  const handleCancelBooking = async () => {
    if (!cancelModalBooking) return;
    setCancelling(true);
    try {
      const res = await api.post(`/me/bookings/${cancelModalBooking.bookingId}/cancel`, {
        reason: cancelReason || 'Cancelled by devotee',
      });
      if (res.data.success) {
        setActionMessage(`Booking ${cancelModalBooking.bookingId} cancelled successfully.`);
        setCancelModalBooking(null);
        setCancelReason('');
        loadBookings();
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-temple-gold text-xs font-semibold tracking-widest uppercase">Devotee Portal</span>
          <h1 className="text-3xl font-bold text-temple-maroon mt-1">My Seva Bookings</h1>
          <p className="text-gray-500 text-sm">
            Manage your upcoming darshans, entrance passes, and historical receipts
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/account"
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 font-medium transition"
          >
            👤 My Account
          </Link>
          <Link
            to="/sevas"
            className="px-4 py-2 bg-temple-maroon text-white rounded-lg text-sm font-semibold hover:bg-temple-maroon/90 transition shadow-sm"
          >
            + Book New Seva
          </Link>
        </div>
      </div>

      {actionMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl flex items-center justify-between">
          <span>✅ {actionMessage}</span>
          <button onClick={() => setActionMessage('')} className="text-green-700 font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 mb-6 gap-2 sm:gap-6 overflow-x-auto">
        {[
          { key: 'upcoming', label: 'Upcoming Bookings', icon: '🗓️' },
          { key: 'past', label: 'Past Bookings', icon: '📜' },
          { key: 'cancelled', label: 'Cancelled', icon: '❌' },
          { key: 'all', label: 'All Records', icon: '📁' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => handleTabChange(t.key as BookingTab)}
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

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 mb-6 flex flex-wrap gap-4 items-center justify-between shadow-sm">
        <div className="flex-1 min-w-[240px]">
          <input
            type="text"
            placeholder="Search by Booking ID (e.g. SVYT-...) or Seva name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-temple-gold outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 font-medium">Date Filter:</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-temple-gold outline-none bg-white"
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="6months">Last 6 Months</option>
            <option value="thisyear">This Year</option>
          </select>
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-6 bg-gray-200 rounded w-2/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : bookings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-2xl border border-temple-gold/20 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-temple-ivory to-white flex items-start justify-between">
                <div>
                  <span className="text-xs text-gray-400 font-mono tracking-wider block">
                    {booking.bookingId}
                  </span>
                  <h3 className="font-bold text-temple-maroon text-lg mt-0.5">{booking.sevaName}</h3>
                  {booking.sevaTeluguName && (
                    <p className="text-xs text-gray-400">{booking.sevaTeluguName}</p>
                  )}
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${getStatusColor(
                      booking.status
                    )}`}
                  >
                    {booking.status}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded ${
                      booking.paymentStatus === 'PAID'
                        ? 'bg-green-50 text-green-700 font-semibold'
                        : 'bg-yellow-50 text-yellow-700 font-semibold'
                    }`}
                  >
                    {booking.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-3 text-sm flex-1">
                <div className="grid grid-cols-2 gap-2 text-gray-600">
                  <div>
                    <p className="text-xs text-gray-400">📅 Date & Timings</p>
                    <p className="font-semibold text-gray-800">
                      {formatDate(booking.date)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">👥 Devotees</p>
                    <p className="font-semibold text-gray-800">{booking.numDevotees} Person(s)</p>
                    <p className="text-xs text-gray-500 truncate">{booking.devoteeName}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-gray-100 text-xs">
                  <div>
                    <span className="text-gray-400">Check-In Status: </span>
                    <span
                      className={`font-semibold ${
                        booking.checkInStatus === 'CHECKED_IN' ? 'text-green-600' : 'text-gray-600'
                      }`}
                    >
                      {booking.checkInStatus === 'CHECKED_IN' ? '✅ Checked In' : '⏳ Gate Pass Ready'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Total: </span>
                    <span className="font-bold text-temple-gold text-sm">
                      {booking.totalAmount > 0 ? formatCurrency(booking.totalAmount) : 'Free'}
                    </span>
                  </div>
                </div>

                {booking.cancellationReason && (
                  <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-lg">
                    Reason: {booking.cancellationReason}
                  </div>
                )}
              </div>

              {/* Card Actions Footer */}
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-2 items-center justify-between">
                <div className="flex gap-2">
                  <Link
                    to={`/my-bookings/${booking.bookingId}`}
                    className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
                  >
                    View Details
                  </Link>

                  {booking.status === 'CONFIRMED' && booking.qrCode && (
                    <button
                      onClick={() => setSelectedQrPass(booking)}
                      className="px-3 py-1.5 bg-temple-gold/20 border border-temple-gold text-temple-maroon rounded-lg text-xs font-bold hover:bg-temple-gold/30 transition flex items-center gap-1"
                    >
                      🎟️ QR Pass
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  {/* Cancel Button for upcoming */}
                  {booking.status === 'CONFIRMED' && activeTab === 'upcoming' && (
                    <button
                      onClick={() => setCancelModalBooking(booking)}
                      className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      Cancel
                    </button>
                  )}

                  {/* Book Again Button for past */}
                  {(activeTab === 'past' || booking.status === 'COMPLETED') && (
                    <Link
                      to={`/booking?seva=${booking.sevaSlug || booking.sevaId}`}
                      className="px-3 py-1.5 bg-temple-maroon text-white rounded-lg text-xs font-semibold hover:bg-temple-maroon/90 transition"
                    >
                      Book Again
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm max-w-lg mx-auto">
          <span className="text-5xl mb-3 block">🙏</span>
          <h3 className="text-lg font-bold text-gray-800">No {activeTab} bookings found</h3>
          <p className="text-gray-500 text-sm mt-1 mb-6">
            You do not have any {activeTab} bookings matching the current filters.
          </p>
          <Link
            to="/sevas"
            className="px-5 py-2.5 bg-temple-gold text-temple-maroon font-bold rounded-xl hover:bg-yellow-400 transition text-sm shadow"
          >
            Explore & Book Sevas
          </Link>
        </div>
      )}

      {/* QR PASS MODAL */}
      {selectedQrPass && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-center border border-temple-gold/30 shadow-2xl relative animate-fadeIn">
            <button
              onClick={() => setSelectedQrPass(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-lg"
            >
              ✕
            </button>

            <span className="text-3xl mb-1 block">🏛️</span>
            <p className="text-xs text-temple-gold font-bold uppercase tracking-wider">
              Sri Venkateswara Swamy Temple
            </p>
            <h3 className="text-lg font-bold text-temple-maroon">{selectedQrPass.sevaName}</h3>
            <p className="text-xs text-gray-500 font-mono mt-0.5">ID: {selectedQrPass.bookingId}</p>

            <div className="my-4 p-3 bg-white rounded-xl border-2 border-dashed border-temple-gold/40 inline-block">
              <img
                src={selectedQrPass.qrCode}
                alt="Entrance QR Pass"
                className="w-48 h-48 mx-auto"
              />
            </div>

            <div className="bg-temple-ivory p-3 rounded-xl text-left text-xs space-y-1 mb-4 border border-temple-gold/20">
              <div className="flex justify-between">
                <span className="text-gray-500">Date:</span>
                <span className="font-semibold">{formatDate(selectedQrPass.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Time:</span>
                <span className="font-semibold">
                  {formatTime(selectedQrPass.startTime)} - {formatTime(selectedQrPass.endTime)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Devotee:</span>
                <span className="font-semibold">{selectedQrPass.devoteeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Devotee Count:</span>
                <span className="font-semibold">{selectedQrPass.numDevotees}</span>
              </div>
            </div>

            <div className="flex gap-2 justify-center">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 border border-temple-maroon text-temple-maroon rounded-lg text-xs font-semibold hover:bg-temple-maroon/10 transition"
              >
                🖨️ Print Pass
              </button>
              <button
                onClick={() => setSelectedQrPass(null)}
                className="px-4 py-2 bg-temple-maroon text-white rounded-lg text-xs font-semibold hover:bg-temple-maroon/90 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CANCELLATION CONFIRMATION MODAL */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-red-200 shadow-2xl">
            <h3 className="text-lg font-bold text-red-700 mb-2">Cancel Seva Booking?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to cancel your booking for{' '}
              <span className="font-bold text-gray-900">{cancelModalBooking.sevaName}</span> on{' '}
              <span className="font-bold text-gray-900">{formatDate(cancelModalBooking.date)}</span>?
              Your slot will be released back to other devotees.
            </p>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Reason for cancellation (Optional):
              </label>
              <input
                type="text"
                placeholder="e.g. Schedule conflict, unwell"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 outline-none"
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setCancelModalBooking(null)}
                disabled={cancelling}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
