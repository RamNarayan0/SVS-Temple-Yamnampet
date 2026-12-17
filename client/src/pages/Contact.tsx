import React, { useState } from 'react';
import api from '../lib/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const res = await api.post('/contact', form);
      if (res.data.success) { setSuccess(true); setForm({ name: '', email: '', phone: '', subject: '', message: '' }); }
      else setError(res.data.error?.message || 'Failed to send message');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to send message. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-temple-maroon">Contact Us</h1>
        <p className="text-gray-500 mt-2">We're here to help with any questions about the temple</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Contact Info */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-6 border border-temple-gold/10">
            <h3 className="font-bold text-temple-maroon mb-3">📍 Temple Address</h3>
            <p className="text-stone-800 font-semibold text-sm">Sri Ranganatha Swamy Temple Complex</p>
            <p className="text-stone-500 text-xs mt-1">Divya Kshetram Sanctum</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-temple-gold/10">
            <h3 className="font-bold text-temple-maroon mb-3">📞 Phone</h3>
            <p className="text-stone-700 text-sm font-medium">+91 98765 43210</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-temple-gold/10">
            <h3 className="font-bold text-temple-maroon mb-3">✉️ Email</h3>
            <p className="text-stone-700 text-sm font-medium">contact@sriranganadhaswamytemple.org</p>
          </div>
          <div className="bg-white rounded-xl p-6 border border-temple-gold/10">
            <h3 className="font-bold text-temple-maroon mb-3">📸 Official Instagram</h3>
            <a
              href="https://www.instagram.com/sriranganadhaswamytemple/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-bold text-amber-700 hover:text-amber-900 underline flex items-center gap-1"
            >
              @sriranganadhaswamytemple ↗
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-temple-gold/10">
          <h2 className="text-xl font-bold text-temple-maroon mb-4">Send a Message</h2>

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              ✅ Message sent successfully! Temple administration will respond soon.
            </div>
          )}
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-500">*</span></label>
              <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone <span className="text-red-500">*</span></label>
                <input type="tel" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject <span className="text-red-500">*</span></label>
              <input type="text" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message <span className="text-red-500">*</span></label>
              <textarea required rows={4} value={form.message} onChange={e => setForm({...form, message: e.target.value})}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-temple-maroon text-white font-semibold rounded-lg hover:bg-temple-maroon/90 transition disabled:opacity-50">
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}