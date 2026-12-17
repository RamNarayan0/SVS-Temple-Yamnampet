import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import { formatCurrency } from '../lib/utils';
import SevaImage from '../components/media/SevaImage';
import { DevotionalDivider, BrassDeepam } from '../components/ui/TempleMotifs';
import type { Seva } from '../types';

export default function Sevas() {
  const [sevas, setSevas] = useState<Seva[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';

  useEffect(() => {
    setLoading(true);
    const params = category ? `?category=${category}` : '';
    api.get(`/sevas${params}`).then(r => {
      if (r.data.success) setSevas(r.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [category]);

  const categories = [
    { label: 'All Sevas', value: '' },
    { label: 'Daily Sevas', value: 'DAILY' },
    { label: 'Special Sevas', value: 'SPECIAL' },
    { label: 'Festival Sevas', value: 'FESTIVAL' },
  ];

  return (
    <div className="min-h-screen bg-stone-50 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-temple-maroon text-xs font-semibold mb-3">
            <BrassDeepam className="w-4 h-4 text-amber-600" />
            <span>శ్రీ రంగనాథ స్వామి వారి దివ్య సేవలు</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-temple-maroon">
            Sacred Temple Sevas & Poojas
          </h1>
          <p className="text-stone-600 text-sm mt-2 max-w-xl mx-auto">
            Participate in daily aradhanas, special archana sevas, and sacred abhishekams conducted according to traditional temple agamas.
          </p>
          <div className="mt-3 text-xs text-amber-800 bg-amber-50 p-2 rounded-lg inline-block border border-amber-200/60">
            ℹ️ All seva timings & offerings are subject to official temple administrator verification.
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => setSearchParams(cat.value ? { category: cat.value } : {})}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-medium transition shadow-sm ${
                category === cat.value
                  ? 'bg-temple-maroon text-amber-100 font-bold border-temple-maroon'
                  : 'bg-white text-stone-700 hover:bg-amber-50 border border-stone-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <DevotionalDivider />

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-stone-200 animate-pulse">
                <div className="h-44 bg-stone-200 rounded-xl mb-4" />
                <div className="h-5 bg-stone-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-stone-200 rounded w-full mb-4" />
                <div className="h-10 bg-stone-200 rounded w-full" />
              </div>
            ))}
          </div>
        )}

        {/* Sevas Grid */}
        {!loading && sevas.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {sevas.map(seva => (
              <div
                key={seva.id}
                className="bg-white rounded-2xl shadow-sm border border-amber-200/80 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col group"
              >
                <div className="h-48 relative overflow-hidden bg-stone-950">
                  <SevaImage
                    src={seva.image_url}
                    sevaName={seva.name}
                    slug={seva.slug}
                    aspectRatio="video"
                    className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-stone-900/85 backdrop-blur-md px-3 py-1 rounded-full text-[11px] text-amber-200 font-serif font-medium border border-amber-500/30">
                    {seva.category?.replace('_', ' ') || 'Daily Seva'}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-temple-maroon text-lg group-hover:text-amber-700 transition">
                      {seva.name}
                    </h3>
                    {seva.name_te && (
                      <p className="text-xs text-amber-800/80 font-telugu mt-0.5 font-medium">
                        {seva.name_te}
                      </p>
                    )}
                    <p className="text-xs text-stone-600 mt-2.5 line-clamp-2 leading-relaxed">
                      {seva.description}
                    </p>
                    <div className="mt-4 flex items-center gap-4 text-xs text-stone-500 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100">
                      <span>⏱ {seva.duration_minutes || 30} mins</span>
                      <span>👥 Max {seva.max_devotees || 'Standard'} Devotees</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase tracking-wider">
                        Offering / Dakshina
                      </span>
                      <span className="font-bold text-stone-800 text-sm">
                        {seva.price > 0 ? formatCurrency(seva.price) : 'Complimentary / Free'}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/sevas/${seva.slug}`}
                        className="px-3 py-1.5 border border-temple-maroon text-temple-maroon rounded-lg hover:bg-amber-50 transition text-xs font-medium"
                      >
                        Details
                      </Link>
                      {seva.booking_enabled && (
                        <Link
                          to={`/booking?seva=${seva.id}`}
                          className="px-4 py-1.5 bg-temple-maroon text-amber-100 font-semibold rounded-lg hover:bg-amber-950 transition text-xs shadow-sm"
                        >
                          Book Seva
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && sevas.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 mt-6">
            <BrassDeepam className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-serif font-bold text-temple-maroon">
              No Sevas Listed in this Category
            </h3>
            <p className="text-stone-500 text-xs mt-1">
              Seva details and schedules are updated regularly by temple administration.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}