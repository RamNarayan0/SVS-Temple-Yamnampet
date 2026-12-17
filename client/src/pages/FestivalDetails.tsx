import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { formatTime, getStatusColor } from '../lib/utils';
import type { Festival } from '../types';

export default function FestivalDetails() {
  const { slug } = useParams();
  const [festival, setFestival] = useState<Festival | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    api.get(`/festivals/${slug}`).then(r => { if (r.data.success) setFestival(r.data.data); }).catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse"><div className="h-48 bg-gray-200 rounded-xl" /></div>;
  if (!festival) return <div className="text-center py-20"><h2 className="text-2xl text-gray-500">Festival not found</h2><Link to="/festivals" className="text-temple-maroon mt-4 inline-block">← Back to Festivals</Link></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/festivals" className="text-temple-maroon text-sm hover:text-temple-gold transition mb-4 inline-block">← Back to Festivals</Link>
      <div className="bg-white rounded-2xl shadow-sm border border-temple-gold/10 overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-temple-saffron/20 to-temple-gold/20 flex items-center justify-center">
          <span className="text-8xl opacity-20">🎉</span>
        </div>
        <div className="p-6 sm:p-8">
          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(festival.status)}`}>{festival.status}</span>
          <h1 className="text-3xl font-bold text-temple-maroon mt-3">{festival.name}</h1>
          {festival.name_te && <p className="text-lg text-gray-400 mt-1">{festival.name_te}</p>}
          <p className="text-sm text-gray-500 mt-2">📅 {festival.start_date} — {festival.end_date}</p>
          <p className="text-gray-600 mt-6 leading-relaxed">{festival.description}</p>

          {festival.schedule && festival.schedule.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-temple-maroon mb-4">Festival Programme</h2>
              <div className="space-y-2">
                {festival.schedule.map(entry => (
                  <div key={entry.id} className="flex items-center gap-4 p-3 bg-temple-ivory rounded-lg">
                    <span className="font-mono text-sm text-temple-maroon font-semibold w-16">{entry.time}</span>
                    <span className="text-gray-700 font-medium">{entry.event_name}</span>
                    {entry.description && <span className="text-gray-400 text-sm ml-auto">{entry.description}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}