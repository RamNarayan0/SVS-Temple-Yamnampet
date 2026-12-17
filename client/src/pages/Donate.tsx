import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { formatCurrency } from '../lib/utils';
import { openRazorpayCheckout } from '../lib/razorpay';
import type { DonationCategory } from '../types';

export default function Donate() {
  const [categories, setCategories] = useState<DonationCategory[]>([]);
  const [selected, setSelected] = useState<DonationCategory | null>(null);
  const [amount, setAmount] = useState(501);
  const [customAmount, setCustomAmount] = useState('');
  const [form, setForm] = useState({
    donor_name: '',
    donor_phone: '',
    donor_email: '',
    pan_number: '',
    message: '',
  });
  const [step, setStep] = useState<'select' | 'details' | 'confirm'>('select');
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState<any>(null);
  const [error, setError] = useState('');
  const [verificationPending, setVerificationPending] = useState('');

  useEffect(() => {
    api
      .get('/donations/categories')
      .then((r) => {
        if (r.data.success) {
          const list = r.data.data || [];
          setCategories(list);
          if (list.length > 0) setSelected(list[0]);
        }
      })
      .catch(() => {});
  }, []);

  const presets = [101, 251, 501, 1116, 2500, 5001];

  const currentAmount = customAmount ? parseInt(customAmount, 10) || 0 : amount;

  const handleDonateSubmit = async () => {
    if (!selected || currentAmount <= 0) return;
    setLoading(true);
    setError('');
    setVerificationPending('');

    try {
      // 1. Create donation intent in backend
      const res = await api.post('/donations', {
        category_id: selected.id,
        amount: currentAmount,
        donor_name: form.donor_name,
        donor_phone: form.donor_phone,
        donor_email: form.donor_email || undefined,
        pan_number: form.pan_number || undefined,
        message: form.message || undefined,
      });

      if (!res.data.success) {
        setError(res.data.error?.message || 'Failed to initialize donation');
        setLoading(false);
        return;
      }

      const donationData = res.data.data;

      // 2. Create Razorpay order
      const orderRes = await api.post('/payments/razorpay/donation-order', {
        donationId: donationData.id,
      });

      if (!orderRes.data.success) {
        setError(orderRes.data.error?.message || 'Failed to create payment order');
        setLoading(false);
        return;
      }

      const paymentOrder = orderRes.data.data;

      if (
        paymentOrder.isTestMode ||
        !paymentOrder.keyId ||
        paymentOrder.keyId === 'rzp_test_placeholder_key'
      ) {
        setVerificationPending('Test mode active: generating official e-Hundi donation receipt...');
        const verifyRes = await api.post('/payments/razorpay/donation-verify', {
          razorpay_order_id: paymentOrder.orderId,
          razorpay_payment_id: `pay_don_test_${Date.now()}`,
          razorpay_signature: `sig_don_test_${Date.now()}`,
        });
        if (verifyRes.data.success) {
          setConfirmation(verifyRes.data.data);
          setStep('confirm');
        } else {
          setError('Donation test verification failed. Please try again.');
        }
        setLoading(false);
        setVerificationPending('');
        return;
      }

      // 3. Open Razorpay Checkout
      await openRazorpayCheckout({
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency || 'INR',
        name: 'Sri Venkateswara Swamy Temple',
        description: `Donation for ${selected.name} (${paymentOrder.receiptNumber})`,
        order_id: paymentOrder.orderId,
        prefill: {
          name: form.donor_name,
          email: form.donor_email || undefined,
          contact: form.donor_phone,
        },
        notes: {
          receiptNumber: paymentOrder.receiptNumber,
          category: selected.name,
        },
        theme: {
          color: '#800000',
        },
        handler: async (response) => {
          setVerificationPending('Verifying donation transaction...');
          try {
            const verifyRes = await api.post('/payments/razorpay/donation-verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              setConfirmation(verifyRes.data.data);
              setStep('confirm');
            } else {
              setError('Payment completed but verification is pending. Please save your reference ID.');
            }
          } catch (vErr: any) {
            setError(vErr.response?.data?.error?.message || 'Verification error. Contact temple admin with your Razorpay payment ID.');
          } finally {
            setLoading(false);
            setVerificationPending('');
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Donation payment window was closed.');
          },
        },
      });
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Donation initialization failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <span className="text-temple-gold text-sm font-semibold tracking-widest uppercase">Sacred Offerings</span>
        <h1 className="text-3xl font-bold text-temple-maroon mt-2">Temple E-Hundi & Donations</h1>
        <p className="text-gray-500 mt-2 text-sm">
          Support Annadanam, Goshala, Temple Renovation, and daily spiritual sevas
        </p>
        <p className="text-xs text-gray-400 italic mt-1">
          Donation accounts and tax benefits pending verification by temple administration.
        </p>
      </div>

      {verificationPending && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-sm flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin" />
          {verificationPending}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{error}</div>
      )}

      {step === 'select' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-temple-maroon mb-3">1. Select Sacred Cause</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelected(cat)}
                  className={`text-left p-5 rounded-xl border transition ${
                    selected?.id === cat.id
                      ? 'border-temple-gold bg-temple-gold/10 shadow'
                      : 'border-gray-200 bg-white hover:border-temple-gold/50'
                  }`}
                >
                  <h3 className="font-bold text-temple-maroon">{cat.name}</h3>
                  {cat.name_te && <p className="text-xs text-gray-400">{cat.name_te}</p>}
                  {cat.description && <p className="text-sm text-gray-500 mt-1">{cat.description}</p>}
                </button>
              ))}
            </div>
          </div>

          {selected && (
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-temple-maroon mb-3">2. Select Offering Amount</h3>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
                {presets.map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setAmount(p);
                      setCustomAmount('');
                    }}
                    className={`py-3 rounded-lg font-semibold transition ${
                      amount === p && !customAmount
                        ? 'bg-temple-maroon text-white shadow'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {formatCurrency(p)}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Or enter a custom amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Enter custom amount"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
                />
              </div>
              <button
                onClick={() => setStep('details')}
                disabled={currentAmount <= 0}
                className="w-full mt-5 py-3 bg-temple-gold text-temple-maroon font-bold rounded-xl hover:bg-yellow-400 transition shadow disabled:opacity-50"
              >
                Continue with {formatCurrency(currentAmount)} →
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'details' && selected && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
            <div>
              <h3 className="font-semibold text-temple-maroon">Donor Information</h3>
              <p className="text-xs text-gray-400">
                Cause: {selected.name} • Amount: {formatCurrency(currentAmount)}
              </p>
            </div>
            <button
              onClick={() => setStep('select')}
              className="text-xs text-temple-maroon hover:underline font-medium"
            >
              Change
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Devotee / Donor Name"
                required
                value={form.donor_name}
                onChange={(e) => setForm({ ...form, donor_name: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  required
                  value={form.donor_phone}
                  onChange={(e) => setForm({ ...form, donor_phone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="For digital receipt"
                  value={form.donor_email}
                  onChange={(e) => setForm({ ...form, donor_email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">PAN Number (Optional)</label>
              <input
                type="text"
                placeholder="For 80G Tax Exemption records"
                value={form.pan_number}
                onChange={(e) => setForm({ ...form, pan_number: e.target.value.toUpperCase() })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none uppercase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Devotional Prayer / Message</label>
              <textarea
                placeholder="Special sankalpam or note..."
                rows={2}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setStep('select')}
              disabled={loading}
              className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition"
            >
              Back
            </button>
            <button
              onClick={handleDonateSubmit}
              disabled={loading || !form.donor_name.trim() || !form.donor_phone.trim()}
              className="flex-1 py-3 bg-temple-gold text-temple-maroon font-bold rounded-xl hover:bg-yellow-400 transition shadow disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-temple-maroon border-t-transparent rounded-full animate-spin" />
                  Opening Razorpay...
                </>
              ) : (
                `Pay with Razorpay (${formatCurrency(currentAmount)})`
              )}
            </button>
          </div>
        </div>
      )}

      {step === 'confirm' && confirmation && (
        <div className="bg-white rounded-2xl p-8 text-center border border-green-200 shadow-sm max-w-lg mx-auto">
          <div className="text-5xl mb-3">🙏</div>
          <h2 className="text-2xl font-bold text-green-700 mb-1">Thank You for Your Sacred Offering!</h2>
          <p className="text-gray-500 mb-6">May Lord Sri Ranganatha Swamy bless you and your family</p>

          <div className="bg-green-50 rounded-xl p-5 mb-6 border border-green-200 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Receipt Number</span>
              <span className="font-bold text-temple-maroon tracking-wider">{confirmation.receiptNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Donor Name</span>
              <span className="font-semibold">{confirmation.donorName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Sacred Cause</span>
              <span className="font-medium">{confirmation.categoryName}</span>
            </div>
            {confirmation.paymentId && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Razorpay Ref</span>
                <span className="font-mono text-xs">{confirmation.paymentId}</span>
              </div>
            )}
            <div className="flex justify-between text-sm pt-2 border-t border-green-200">
              <span className="text-gray-600 font-semibold">Amount Contributed</span>
              <span className="text-lg font-bold text-temple-gold">{formatCurrency(confirmation.amount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 border border-temple-maroon text-temple-maroon rounded-lg hover:bg-temple-maroon/10 transition font-medium"
            >
              🖨️ Print Receipt
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 bg-temple-maroon text-white rounded-lg hover:bg-temple-maroon/90 transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}