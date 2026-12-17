import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { formatCurrency } from '../lib/utils';
import SevaImage from '../components/media/SevaImage';
import type { Seva } from '../types';

export default function SevaDetails() {
  const { slug } = useParams();
  const [seva, setSeva] = useState<Seva | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    api.get(`/sevas/${slug}`).then(r => { if (r.data.success) setSeva(r.data.data); }).catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12"><div className="animate-pulse space-y-4"><div className="h-48 bg-gray-200 rounded-xl" /><div className="h-8 bg-gray-200 rounded w-1/2" /><div className="h-4 bg-gray-200 rounded w-full" /></div></div>;
  if (!seva) return <div className="text-center py-20"><h2 className="text-2xl text-gray-500">Seva not found</h2><Link to="/sevas" className="text-temple-maroon mt-4 inline-block">← Back to Sevas</Link></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/sevas" className="text-temple-maroon text-sm hover:text-temple-gold transition mb-4 inline-block">← Back to Sevas</Link>
      
      <div className="bg-white rounded-2xl shadow-sm border border-temple-gold/10 overflow-hidden">
        <div className="h-56 sm:h-72 overflow-hidden relative bg-stone-900">
          <SevaImage
            src={seva.image_url}
            sevaName={seva.name}
            slug={seva.slug}
            aspectRatio="auto"
            className="w-full h-full"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <span className="text-xs px-2 py-1 bg-temple-gold/10 text-temple-gold rounded-full font-semibold">{seva.category}</span>
              <h1 className="text-3xl font-bold text-temple-maroon mt-3">{seva.name}</h1>
              {seva.name_te && <p className="text-lg text-gray-400 mt-1">{seva.name_te}</p>}
            </div>
            <span className="text-2xl font-bold text-temple-gold">{seva.price > 0 ? formatCurrency(seva.price) : 'Free'}</span>
          </div>

          <p className="text-gray-600 mt-6 leading-relaxed">{seva.description}</p>

          {/* Details grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 p-4 bg-temple-ivory rounded-xl">
            <div><span className="text-xs text-gray-400">Duration</span><p className="font-semibold text-temple-maroon">{seva.duration_minutes} minutes</p></div>
            <div><span className="text-xs text-gray-400">Max Devotees</span><p className="font-semibold text-temple-maroon">{seva.max_devotees} per booking</p></div>
            <div><span className="text-xs text-gray-400">Booking</span><p className="font-semibold text-temple-maroon">{seva.booking_enabled ? 'Available' : 'Contact Temple'}</p></div>
            {seva.reporting_time && <div><span className="text-xs text-gray-400">Reporting Time</span><p className="font-semibold text-temple-maroon">{seva.reporting_time}</p></div>}
            {seva.reporting_location && <div><span className="text-xs text-gray-400">Reporting Location</span><p className="font-semibold text-temple-maroon">{seva.reporting_location}</p></div>}
            {seva.dress_code && <div><span className="text-xs text-gray-400">Dress Code</span><p className="font-semibold text-temple-maroon">{seva.dress_code}</p></div>}
          </div>

          {/* Instructions */}
          {seva.instructions && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
              <h3 className="font-semibold text-yellow-800 mb-2">📋 Instructions</h3>
              <p className="text-sm text-yellow-700">{seva.instructions}</p>
            </div>
          )}

          {seva.cancellation_policy && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <h3 className="font-semibold text-gray-700 mb-2">Cancellation Policy</h3>
              <p className="text-sm text-gray-500">{seva.cancellation_policy}</p>
            </div>
          )}

          {/* CTA */}
          {seva.booking_enabled ? (
            <div className="mt-8 text-center">
              <Link to={`/booking?seva=${seva.id}`} className="inline-block px-10 py-3.5 bg-temple-gold text-temple-maroon font-bold rounded-xl hover:bg-yellow-400 transition shadow-lg text-lg">
                Book This Seva
              </Link>
            </div>
          ) : (
            <p className="mt-6 text-center text-gray-500">Online booking is not available for this seva. Please contact the temple for arrangements.</p>
          )}
        </div>
      </div>
    </div>
  );
}