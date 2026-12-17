import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';
import { formatCurrency, formatTime, getStatusColor, formatDate } from '../lib/utils';

export default function BookingDetails() {
  const { bookingId } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(`/auth?redirect=/my-bookings/${bookingId}`);
      return;
    }

    setLoading(true);
    api
      .get(`/me/bookings/${bookingId}`)
      .then((res) => {
        if (res.data.success) {
          setBooking(res.data.data);
        } else {
          setError(res.data.error?.message || 'Booking not found');
        }
      })
      .catch((err) => {
        setError(err.response?.data?.error?.message || 'Unable to retrieve booking details');
      })
      .finally(() => setLoading(false));
  }, [bookingId, isAuthenticated, navigate]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(true);
    try {
      const res = await api.post(`/me/bookings/${bookingId}/cancel`, {
        reason: 'Cancelled from Booking Details',
      });
      if (res.data.success) {
        alert('Booking cancelled successfully');
        window.location.reload();
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-10 h-10 border-4 border-temple-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Loading booking record...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <span className="text-5xl mb-3 block">⚠️</span>
        <h2 className="text-2xl font-bold text-gray-800">Booking Record Not Found</h2>
        <p className="text-gray-500 mt-2 mb-6">{error || 'Unable to load booking details.'}</p>
        <Link
          to="/my-bookings"
          className="px-5 py-2.5 bg-temple-maroon text-white font-semibold rounded-xl"
        >
          ← Return to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
        <Link to="/my-bookings" className="hover:text-temple-maroon">
          My Bookings
        </Link>
        <span>/</span>
        <span className="text-gray-600 font-mono">{booking.bookingId}</span>
      </div>

      {/* Main Printable Ticket Card */}
      <div className="bg-white rounded-3xl border border-temple-gold/30 shadow-lg overflow-hidden">
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-temple-maroon to-red-950 text-white p-6 sm:p-8 relative">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <span className="text-temple-gold text-xs font-bold tracking-widest uppercase block">
                Official Seva Entry Pass
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold mt-1">Sri Ranganatha Swamy Temple</h1>
              <p className="text-xs text-gray-300 mt-0.5">Divya Kshetram Sanctum</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-gray-300 block">Booking Reference</span>
              <span className="text-xl sm:text-2xl font-mono font-bold text-temple-gold">
                {booking.bookingId}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Status Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-temple-ivory rounded-2xl border border-temple-gold/20">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Booking Status:</span>
              <span className={`text-xs px-3 py-1 rounded-full font-bold ${getStatusColor(booking.status)}`}>
                {booking.status}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Payment Status:</span>
              <span
                className={`text-xs px-3 py-1 rounded-full font-bold ${
                  booking.paymentStatus === 'PAID'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {booking.paymentStatus}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Gate Pass:</span>
              <span
                className={`text-xs px-3 py-1 rounded-full font-bold ${
                  booking.checkInStatus === 'CHECKED_IN'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {booking.checkInStatus === 'CHECKED_IN' ? 'Checked In' : 'Active Pass'}
              </span>
            </div>
          </div>

          {/* Seva & Schedule Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Sacred Seva</p>
              <h3 className="text-xl font-bold text-temple-maroon mt-1">{booking.sevaName}</h3>
              {booking.sevaTeluguName && (
                <p className="text-sm text-gray-500">{booking.sevaTeluguName}</p>
              )}
              <p className="text-xs text-gray-400 mt-2">Category: {booking.category || 'DAILY_SEVA'}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Scheduled Timings</p>
              <p className="text-base font-bold text-gray-900 mt-1">
                📅 {formatDate(booking.date)}
              </p>
              <p className="text-sm text-gray-700 mt-0.5">
                ⏰ {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Reporting: {booking.reportingLocation || 'Temple Entrance Gate'}
              </p>
            </div>
          </div>

          {/* Devotees Information */}
          <div className="pb-6 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Devotees ({booking.numDevotees} Registered)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(booking.devotees || [{ name: booking.devoteeName }]).map((devotee: any, idx: number) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="font-semibold text-sm text-gray-900">
                    {idx + 1}. {devotee.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {devotee.gothram ? `Gothram: ${devotee.gothram}` : `Primary: ${booking.devoteePhone}`}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Transaction Info */}
          <div className="pb-6 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Payment & Receipt Information
            </p>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-gray-400 block">Total Amount</span>
                <span className="text-base font-bold text-temple-gold">
                  {booking.totalAmount > 0 ? formatCurrency(booking.totalAmount) : 'Free'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">Receipt Number</span>
                <span className="font-mono font-medium text-gray-800">
                  {booking.receiptNumber || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">Razorpay Payment ID</span>
                <span className="font-mono text-gray-800 truncate block">
                  {booking.razorpayPaymentId || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">Booking Date</span>
                <span className="text-gray-800">{formatDate(booking.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* QR Code Pass Box */}
          {booking.status === 'CONFIRMED' && booking.qrCode && (
            <div className="p-6 bg-temple-ivory rounded-2xl border-2 border-dashed border-temple-gold/40 text-center">
              <p className="text-sm font-bold text-temple-maroon mb-1">Devotee QR Entrance Verification</p>
              <p className="text-xs text-gray-500 mb-4">
                Please present this QR pass at the entrance scan point on arrival
              </p>
              <img
                src={booking.qrCode}
                alt="Entrance QR Pass"
                className="w-48 h-48 mx-auto rounded-xl border border-gray-200 bg-white p-2 shadow-sm"
              />
              <p className="text-[10px] text-gray-400 font-mono mt-2">{booking.qrToken}</p>
            </div>
          )}

          {/* Instructions */}
          {booking.instructions && (
            <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200 text-xs text-yellow-800 space-y-1">
              <p className="font-bold">📋 Instructions & Dress Code:</p>
              <p>{booking.instructions}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 justify-between items-center pt-2">
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-temple-maroon text-white font-semibold rounded-xl hover:bg-temple-maroon/90 transition text-sm flex items-center gap-2 shadow"
              >
                🖨️ Print Receipt Pass
              </button>
              <Link
                to={`/booking?seva=${booking.sevaSlug || booking.sevaId}`}
                className="px-4 py-2.5 border border-temple-gold text-temple-maroon font-semibold rounded-xl hover:bg-temple-gold/10 transition text-sm"
              >
                Book Again
              </Link>
            </div>

            {booking.status === 'CONFIRMED' && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="px-4 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg transition font-medium"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
