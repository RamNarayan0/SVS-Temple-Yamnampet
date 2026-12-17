import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { getStatusColor } from '../lib/utils';
import type { Festival } from '../types';

export default function Festivals() {
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/festivals').then(r => { if (r.data.success) setFestivals(r.data.data || []); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const upcoming = festivals.filter(f => f.status === 'UPCOMING' || f.status === 'ONGOING');
  const past = festivals.filter(f => f.status === 'COMPLETED');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <span className="text-temple-gold text-sm font-semibold tracking-widest uppercase">Celebrations</span>
        <h1 className="text-3xl font-bold text-temple-maroon mt-2">Temple Festivals</h1>
        <p className="text-gray-500 mt-2 text-sm italic">Festival dates pending verification by temple administration.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-white rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div className="mb-12">
              <h2 className="text-xl font-semibold text-temple-maroon mb-4">Upcoming Festivals</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcoming.map(fest => (
                  <Link key={fest.id} to={`/festivals/${fest.slug}`}
                    className="bg-white rounded-xl border border-temple-gold/10 overflow-hidden hover:shadow-lg transition group">
                    <div className="h-32 bg-gradient-to-br from-temple-saffron/20 to-temple-gold/20 flex items-center justify-center">
                      <span className="text-5xl opacity-30">🎉</span>
                    </div>
                    <div className="p-5">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(fest.status)}`}>{fest.status}</span>
                      <h3 className="font-bold text-temple-maroon text-lg mt-2 group-hover:text-temple-gold transition">{fest.name}</h3>
                      {fest.name_te && <p className="text-sm text-gray-400">{fest.name_te}</p>}
                      <p className="text-xs text-gray-500 mt-1">{fest.start_date} — {fest.end_date}</p>
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">{fest.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-600 mb-4">Past Festivals</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {past.map(fest => (
                  <Link key={fest.id} to={`/festivals/${fest.slug}`} className="bg-gray-50 rounded-xl p-5 border border-gray-200 opacity-70 hover:opacity-100 transition">
                    <h3 className="font-semibold text-gray-700">{fest.name}</h3>
                    <p className="text-xs text-gray-400 mt-1">{fest.start_date} — {fest.end_date}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {festivals.length === 0 && (
            <div className="text-center py-16">
              <span className="text-5xl mb-4 block">🎉</span>
              <h3 className="text-xl font-semibold text-gray-600">Festival Schedule Coming Soon</h3>
              <p className="text-gray-400 mt-2">Festival schedule will be announced by temple administration.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}