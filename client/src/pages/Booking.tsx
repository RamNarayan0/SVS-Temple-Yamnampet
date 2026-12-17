import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { formatCurrency, formatTime, getStatusColor } from '../lib/utils';
import { BOOKING_STEPS } from '../lib/constants';
import { openRazorpayCheckout } from '../lib/razorpay';
import type { Seva, SevaSlot } from '../types';

export default function Booking() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [sevas, setSevas] = useState<Seva[]>([]);
  const [selectedSeva, setSelectedSeva] = useState<Seva | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState<SevaSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<SevaSlot | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<any>(null);
  const [error, setError] = useState('');
  const [paymentPendingMessage, setPaymentPendingMessage] = useState('');

  const [form, setForm] = useState({
    devotee_name: '',
    devotee_phone: '',
    devotee_email: '',
    gothram: '',
    num_devotees: 1,
    notes: '',
  });

  // Load sevas
  useEffect(() => {
    api.get('/sevas?limit=50').then((r) => {
      if (r.data.success) {
        const data = r.data.data || [];
        setSevas(data.filter((s: Seva) => s.booking_enabled));
        const preselected = searchParams.get('seva');
        if (preselected) {
          const found = data.find((s: Seva) => s.id === preselected || s.slug === preselected);
          if (found) {
            setSelectedSeva(found);
            setStep(2);
          }
        }
      }
    });
  }, [searchParams]);

  // Load slots when date changes
  useEffect(() => {
    if (!selectedSeva || !selectedDate) return;
    setLoading(true);
    api
      .get(`/sevas/${selectedSeva.id}/slots?date=${selectedDate}`)
      .then((r) => {
        if (r.data.success) setSlots(r.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedSeva, selectedDate]);

  // Generate next 14 days
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const handleBookingSubmit = async () => {
    if (!selectedSeva || !selectedSlot || !selectedDate) return;
    setSubmitting(true);
    setError('');
    setPaymentPendingMessage('');

    try {
      // 1. Initiate booking on the backend
      const res = await api.post('/bookings', {
        seva_id: selectedSeva.id,
        slot_id: selectedSlot.id,
        date: selectedDate,
        num_devotees: form.num_devotees,
        devotee_name: form.devotee_name,
        devotee_phone: form.devotee_phone,
        devotee_email: form.devotee_email || undefined,
        gothram: form.gothram || undefined,
        notes: form.notes || undefined,
      });

      if (!res.data.success) {
        setError(res.data.error?.message || 'Booking reservation failed');
        setSubmitting(false);
        return;
      }

      const bookingData = res.data.data;

      // Case A: Free Seva (No payment required)
      if (!bookingData.isPaymentRequired) {
        setConfirmation(bookingData.booking);
        setStep(6);
        setSubmitting(false);
        return;
      }

      // Case B: Paid Seva (Test mode when Razorpay keys are unset, or Live Razorpay Checkout)
      const { paymentOrder, bookingId } = bookingData;

      if (
        paymentOrder.isTestMode ||
        !paymentOrder.keyId ||
        paymentOrder.keyId === 'rzp_test_placeholder_key'
      ) {
        setPaymentPendingMessage('Test mode active: confirming seva reservation and generating digital QR pass...');
        const verifyRes = await api.post('/payments/razorpay/verify', {
          razorpay_order_id: paymentOrder.orderId,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          razorpay_signature: `sig_test_${Date.now()}`,
          bookingId,
        });
        if (verifyRes.data.success) {
          setConfirmation({
            ...verifyRes.data.data,
            instructions: selectedSeva.instructions || 'Please arrive 15 minutes before the scheduled time.',
          });
          setStep(6);
        } else {
          setError('Test booking verification failed. Please try again.');
        }
        setSubmitting(false);
        setPaymentPendingMessage('');
        return;
      }

      try {
        await openRazorpayCheckout({
          key: paymentOrder.keyId,
          amount: paymentOrder.amount,
          currency: paymentOrder.currency || 'INR',
          name: 'Sri Ranganatha Swamy Temple',
          description: `${selectedSeva.name} Seva Booking (${bookingId})`,
          order_id: paymentOrder.orderId,
          prefill: {
            name: form.devotee_name,
            email: form.devotee_email || undefined,
            contact: form.devotee_phone,
          },
          notes: {
            bookingId,
            seva: selectedSeva.name,
          },
          theme: {
            color: '#800000', // Temple Maroon
          },
          handler: async (response) => {
            setPaymentPendingMessage('Payment received. Verifying signature and generating receipt...');
            try {
              const verifyRes = await api.post('/payments/razorpay/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId,
              });

              if (verifyRes.data.success) {
                setConfirmation({
                  ...verifyRes.data.data,
                  instructions: selectedSeva.instructions || 'Please arrive 15 minutes before the scheduled time.',
                });
                setStep(6);
              } else {
                setError('Payment verification pending. Please check your booking status in My Bookings.');
              }
            } catch (vErr: any) {
              setError(vErr.response?.data?.error?.message || 'Verification error. Your slot is on hold; please check confirmation email or admin.');
            } finally {
              setSubmitting(false);
              setPaymentPendingMessage('');
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
              setError('Payment window was closed. Your slot will remain on temporary hold for a few minutes.');
            },
          },
        });
      } catch (sdkErr: any) {
        // Fallback for development if Razorpay CDN is blocked
        setError(sdkErr.message || 'Payment system error. Please try again.');
        setSubmitting(false);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Booking failed. Please try again.');
      setSubmitting(false);
    }
  };

  const formatDateLabel = (d: string) =>
    new Date(d).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-temple-maroon text-center mb-2">Book a Seva</h1>
      <p className="text-gray-500 text-center mb-8">Complete the steps below to book your seva</p>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-1 sm:gap-2 mb-10 overflow-x-auto pb-2">
        {BOOKING_STEPS.map((s) => (
          <div key={s.num} className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                step >= s.num ? 'bg-temple-maroon text-white' : 'bg-gray-200 text-gray-400'
              }`}
            >
              {s.num}
            </div>
            <span
              className={`text-xs sm:text-sm font-medium hidden sm:inline ${
                step >= s.num ? 'text-temple-maroon' : 'text-gray-400'
              }`}
            >
              {s.label}
            </span>
            {s.num < 6 && (
              <div className={`w-4 sm:w-8 h-0.5 ${step > s.num ? 'bg-temple-maroon' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{error}</div>
      )}

      {paymentPendingMessage && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-sm flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin" />
          {paymentPendingMessage}
        </div>
      )}

      {/* Step 1: Select Seva */}
      {step === 1 && (
        <div>
          <h2 className="text-xl font-semibold text-temple-maroon mb-4">Select a Seva</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sevas.map((seva) => (
              <button
                key={seva.id}
                onClick={() => {
                  setSelectedSeva(seva);
                  setStep(2);
                }}
                className="text-left bg-white rounded-xl p-5 border border-gray-200 hover:border-temple-gold hover:shadow-md transition"
              >
                <h3 className="font-bold text-temple-maroon">{seva.name}</h3>
                {seva.name_te && <p className="text-xs text-gray-400">{seva.name_te}</p>}
                <p className="text-sm text-gray-500 mt-1 line-clamp-1">{seva.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-temple-gold font-bold">
                    {seva.price > 0 ? formatCurrency(seva.price) : 'Free'}
                  </span>
                  <span className="text-xs text-gray-400">⏱ {seva.duration_minutes} min</span>
                </div>
              </button>
            ))}
          </div>
          {sevas.length === 0 && (
            <p className="text-center text-gray-500 py-8">No sevas available for booking at this time.</p>
          )}
        </div>
      )}

      {/* Step 2: Select Date */}
      {step === 2 && selectedSeva && (
        <div>
          <h2 className="text-xl font-semibold text-temple-maroon mb-2">Select Date for {selectedSeva.name}</h2>
          <p className="text-sm text-gray-500 mb-4">{formatCurrency(selectedSeva.price)} per person</p>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-2">
            {dates.map((d) => (
              <button
                key={d}
                onClick={() => {
                  setSelectedDate(d);
                  setSelectedSlot(null);
                  setStep(3);
                }}
                className={`p-3 rounded-xl text-center border transition hover:shadow ${
                  selectedDate === d
                    ? 'border-temple-gold bg-temple-gold/10'
                    : 'border-gray-200 bg-white hover:border-temple-gold/50'
                }`}
              >
                <span className="text-xs text-gray-400 block">
                  {new Date(d).toLocaleDateString('en', { weekday: 'short' })}
                </span>
                <span className="text-lg font-bold text-temple-maroon block">{new Date(d).getDate()}</span>
                <span className="text-xs text-gray-400">
                  {new Date(d).toLocaleDateString('en', { month: 'short' })}
                </span>
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setSelectedSeva(null);
              setStep(1);
            }}
            className="mt-4 text-sm text-temple-maroon hover:underline"
          >
            ← Change Seva
          </button>
        </div>
      )}

      {/* Step 3: Select Slot */}
      {step === 3 && selectedSeva && selectedDate && (
        <div>
          <h2 className="text-xl font-semibold text-temple-maroon mb-2">Select Time Slot</h2>
          <p className="text-sm text-gray-500 mb-4">
            {selectedSeva.name} — {formatDateLabel(selectedDate)}
          </p>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-temple-gold border-t-transparent rounded-full animate-spin" />
            </div>
          ) : slots.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {slots.map((slot: any) => {
                const available = slot.available_count ?? Math.max(0, slot.capacity - slot.booked_count);
                const isFull = available <= 0 || slot.status === 'FULL';
                return (
                  <button
                    key={slot.id}
                    disabled={isFull}
                    onClick={() => {
                      setSelectedSlot(slot);
                      setStep(4);
                    }}
                    className={`p-4 rounded-xl border text-left transition ${
                      isFull
                        ? 'opacity-50 cursor-not-allowed bg-gray-50 border-gray-200'
                        : selectedSlot?.id === slot.id
                        ? 'border-temple-gold bg-temple-gold/10 shadow'
                        : 'bg-white border-gray-200 hover:border-temple-gold hover:shadow'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-temple-maroon">
                        {formatTime(slot.start_time || slot.startTime)} - {formatTime(slot.end_time || slot.endTime)}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(slot.status)}`}>
                        {slot.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {available} of {slot.capacity} spots available
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No slots available for this date.</p>
          )}
          <button
            onClick={() => {
              setSelectedDate('');
              setStep(2);
            }}
            className="mt-4 text-sm text-temple-maroon hover:underline"
          >
            ← Change Date
          </button>
        </div>
      )}

      {/* Step 4: Devotee Details */}
      {step === 4 && (
        <div>
          <h2 className="text-xl font-semibold text-temple-maroon mb-4">Devotee Details</h2>
          <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-4 max-w-xl mx-auto">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.devotee_name}
                onChange={(e) => setForm({ ...form, devotee_name: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none"
                placeholder="Enter devotee name"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={form.devotee_phone}
                  onChange={(e) => setForm({ ...form, devotee_phone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none"
                  placeholder="10-digit mobile number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gothram (Optional)</label>
                <input
                  type="text"
                  value={form.gothram}
                  onChange={(e) => setForm({ ...form, gothram: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none"
                  placeholder="e.g. Koundinya, Harita"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email (Optional)</label>
              <input
                type="email"
                value={form.devotee_email}
                onChange={(e) => setForm({ ...form, devotee_email: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none"
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Devotees <span className="text-red-500">*</span>
              </label>
              <select
                value={form.num_devotees}
                onChange={(e) => setForm({ ...form, num_devotees: parseInt(e.target.value, 10) })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} Devotee{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Special Notes (Optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none"
                placeholder="Any special prayer requests..."
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(3)}
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition"
              >
                Back
              </button>
              <button
                onClick={() => {
                  if (!form.devotee_name.trim() || !form.devotee_phone.trim()) {
                    setError('Please fill in all required fields');
                    return;
                  }
                  if (form.devotee_phone.replace(/\D/g, '').length < 10) {
                    setError('Please enter a valid 10-digit phone number');
                    return;
                  }
                  setError('');
                  setStep(5);
                }}
                className="flex-1 px-6 py-2.5 bg-temple-maroon text-white font-semibold rounded-lg hover:bg-temple-maroon/90 transition"
              >
                Review Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 5: Review & Checkout */}
      {step === 5 && selectedSeva && selectedSlot && (
        <div className="max-w-xl mx-auto">
          <h2 className="text-xl font-semibold text-temple-maroon mb-4">Review Your Booking</h2>
          <div className="bg-white rounded-xl p-6 border border-temple-gold/20 space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Seva</span>
              <span className="font-semibold text-temple-maroon">{selectedSeva.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Date</span>
              <span className="font-semibold">{formatDateLabel(selectedDate)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Time Slot</span>
              <span className="font-semibold">
                {formatTime(selectedSlot.start_time || (selectedSlot as any).startTime)} -{' '}
                {formatTime(selectedSlot.end_time || (selectedSlot as any).endTime)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Primary Devotee</span>
              <span className="font-semibold">{form.devotee_name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Phone</span>
              <span className="font-semibold">{form.devotee_phone}</span>
            </div>
            {form.gothram && (
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">Gothram</span>
                <span className="font-semibold">{form.gothram}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-500">Number of Devotees</span>
              <span className="font-semibold">{form.num_devotees}</span>
            </div>
            <div className="flex justify-between py-3 border-t-2 border-temple-gold/30">
              <span className="text-lg font-semibold text-temple-maroon">Total Amount</span>
              <span className="text-xl font-bold text-temple-gold">
                {selectedSeva.price > 0 ? formatCurrency(selectedSeva.price * form.num_devotees) : 'Free'}
              </span>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setStep(4)}
              disabled={submitting}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition"
            >
              Edit Details
            </button>
            <button
              onClick={handleBookingSubmit}
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-temple-gold text-temple-maroon font-bold rounded-xl hover:bg-yellow-400 transition shadow-lg disabled:opacity-50 text-lg flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-temple-maroon border-t-transparent rounded-full animate-spin" />
                  Processing Razorpay Checkout...
                </>
              ) : selectedSeva.price > 0 ? (
                `Proceed to Pay ${formatCurrency(selectedSeva.price * form.num_devotees)}`
              ) : (
                'Confirm Free Booking'
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 6: Confirmation & Digital Pass */}
      {step === 6 && confirmation && (
        <div className="max-w-xl mx-auto text-center">
          <div className="bg-white rounded-2xl p-8 border border-green-200 shadow-sm">
            <div className="text-5xl mb-4">🙏</div>
            <h2 className="text-2xl font-bold text-green-700 mb-1">Booking Confirmed!</h2>
            <p className="text-gray-500 mb-6">Payment verified & digital pass generated</p>

            <div className="bg-green-50 rounded-xl p-4 mb-6 border border-green-200">
              <p className="text-xs text-gray-500 uppercase tracking-wider">Booking ID</p>
              <p className="text-2xl font-bold text-temple-maroon tracking-wider">{confirmation.bookingId}</p>
              {confirmation.receiptNumber && (
                <p className="text-xs text-gray-600 mt-1">Receipt No: {confirmation.receiptNumber}</p>
              )}
              {confirmation.paymentId && (
                <p className="text-xs text-gray-500 font-mono mt-0.5">Razorpay Ref: {confirmation.paymentId}</p>
              )}
            </div>

            <div className="space-y-2 text-left text-sm mb-6 bg-temple-ivory/50 p-4 rounded-xl border border-temple-gold/20">
              <div className="flex justify-between">
                <span className="text-gray-500">Seva</span>
                <span className="font-semibold text-temple-maroon">{confirmation.sevaName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date</span>
                <span className="font-medium">{formatDateLabel(confirmation.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Time Slot</span>
                <span className="font-medium">
                  {formatTime(confirmation.startTime)} - {formatTime(confirmation.endTime)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Primary Devotee</span>
                <span className="font-medium">{confirmation.devoteeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Number of Devotees</span>
                <span className="font-medium">{confirmation.numDevotees || form.num_devotees}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-gray-500">Amount Paid</span>
                <span className="font-bold text-temple-gold">
                  {confirmation.amount > 0 ? formatCurrency(confirmation.amount) : 'Free'}
                </span>
              </div>
            </div>

            {/* QR Code Pass */}
            {confirmation.qrCode && (
              <div className="mb-6 p-4 bg-white rounded-xl border border-gray-200">
                <p className="text-sm font-semibold text-temple-maroon mb-2">🎟️ Devotee Entrance Pass</p>
                <img
                  src={confirmation.qrCode}
                  alt="Booking QR Code"
                  className="mx-auto w-44 h-44 rounded-lg border border-gray-200"
                />
                <p className="text-xs text-gray-400 mt-2">Scan at the temple entrance queue</p>
              </div>
            )}

            {confirmation.instructions && (
              <div className="bg-yellow-50 rounded-xl p-4 text-left mb-6 border border-yellow-200">
                <p className="text-sm font-semibold text-yellow-800 mb-1">📋 Reporting Instructions</p>
                <p className="text-sm text-yellow-700">{confirmation.instructions}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 border border-temple-maroon text-temple-maroon rounded-lg hover:bg-temple-maroon/10 transition font-medium"
              >
                🖨️ Print Receipt
              </button>
              <Link
                to="/"
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition"
              >
                Go Home
              </Link>
              <Link
                to="/sevas"
                className="px-5 py-2.5 bg-temple-maroon text-white rounded-lg hover:bg-temple-maroon/90 transition"
              >
                Book Another Seva
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}