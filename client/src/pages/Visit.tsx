import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { formatTime } from '../lib/utils';
import { BrassDeepam, SacredLotus, DevotionalDivider } from '../components/ui/TempleMotifs';
import type { ScheduleEntry } from '../types';

export default function Visit() {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  useEffect(() => {
    api.get('/schedule/today').then(r => {
      if (r.data.success) setSchedule(r.data.data.schedule || []);
    }).catch(() => {});
  }, []);

  return (
    <div className="bg-stone-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4">
        <DevotionalDivider title="Plan Your Temple Visit" subtitle="దర్శన మార్గదర్శిని • Yamnampet, Ghatkesar" />

        <div className="space-y-6 mt-8">
          {/* Temple Timings */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-amber-200/70">
            <div className="flex items-center gap-3 mb-4">
              <BrassDeepam className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold font-serif text-temple-maroon">Daily Temple Timings & Darshan Hours</h2>
            </div>
            {schedule.length > 0 ? (
              <div className="space-y-2">
                {schedule.map((item, i) => (
                  <div key={item.id || i} className="flex items-center gap-4 py-2.5 border-b border-amber-100/60 last:border-0">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="font-mono text-sm text-temple-maroon font-bold w-24">{formatTime(item.start_time)}</span>
                    <span className="text-stone-800 font-medium">{item.event_name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-stone-500 text-sm">Morning: 05:30 AM – 12:30 PM | Evening: 04:30 PM – 08:30 PM</p>
            )}
          </section>

          {/* How to Reach */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-amber-200/70">
            <div className="flex items-center gap-3 mb-4">
              <SacredLotus className="w-5 h-5 text-amber-600" />
              <h2 className="text-xl font-bold font-serif text-temple-maroon">Location & How to Reach</h2>
            </div>
            <p className="text-stone-900 font-serif font-bold text-lg">Sri Ranganatha Swamy Temple Complex</p>
            <p className="text-stone-600 text-sm mt-1">
              Yamnampet & Edulabad, Ghatkesar Mandal, Medchal-Malkajgiri District, Hyderabad, Telangana — 501301.
            </p>
            <div className="mt-4 bg-gradient-to-br from-amber-50 to-stone-100 rounded-2xl border border-amber-200 p-6 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-full sm:w-48 h-36 rounded-xl overflow-hidden shadow-md border-2 border-amber-300 shrink-0 bg-stone-900">
                <img
                  src="/media/photos/insta_photo_1.png"
                  alt="Sri Ranganatha Swamy Temple Gopuram"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-serif font-bold text-temple-maroon text-base">Sri Ranganatha Swamy Sanctum (Uttara Srivilliputhur)</h3>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  Located near Ghatkesar on the Hyderabad-Warangal corridor. Accessible via TSRTC buses, Ghatkesar Railway Station, and Uppal Metro link.
                </p>
                <a
                  href="https://www.google.com/maps/search/Sri+Ranganatha+Swamy+Temple+Yamnampet+Ghatkesar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-temple-maroon text-amber-100 rounded-xl text-sm font-semibold hover:bg-amber-950 transition shadow-md"
                >
                  <span>Open Directions on Google Maps</span>
                  <span>↗</span>
                </a>
              </div>
            </div>
          </section>

          {/* Dress Code */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-amber-200/70">
            <div className="flex items-center gap-3 mb-3">
              <BrassDeepam className="w-5 h-5 text-amber-500" />
              <h2 className="text-xl font-bold font-serif text-temple-maroon">Traditional Attire & Dress Code</h2>
            </div>
            <p className="text-stone-700 text-sm leading-relaxed">
              To preserve sacred sanctity, traditional Indian attire is recommended for all devotees entering the sanctum and participating in special sevas:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs sm:text-sm text-stone-700">
              <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200/60">
                <strong className="text-temple-maroon block mb-1">For Gents & Boys:</strong>
                Traditional Dhoti & Uttariyam / Kurta Pyjama.
              </div>
              <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200/60">
                <strong className="text-temple-maroon block mb-1">For Ladies & Girls:</strong>
                Saree, Half-Saree, or Chudidhar with Dupatta.
              </div>
            </div>
          </section>

          {/* Do's and Don'ts */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-amber-200/70">
            <div className="flex items-center gap-3 mb-4">
              <SacredLotus className="w-5 h-5 text-amber-600" />
              <h2 className="text-xl font-bold font-serif text-temple-maroon">Temple Code of Conduct</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-emerald-50/70 p-5 rounded-2xl border border-emerald-200/70">
                <h3 className="font-serif font-bold text-emerald-900 mb-3 text-sm">Sacred Do's</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-emerald-950">
                  <li className="flex items-start gap-2"><span>•</span> Maintain silent contemplation and devotion</li>
                  <li className="flex items-start gap-2"><span>•</span> Follow orderly queue discipline</li>
                  <li className="flex items-start gap-2"><span>•</span> Wear traditional prescribed attire</li>
                  <li className="flex items-start gap-2"><span>•</span> Keep the temple complex clean and sacred</li>
                </ul>
              </div>
              <div className="bg-rose-50/70 p-5 rounded-2xl border border-rose-200/70">
                <h3 className="font-serif font-bold text-rose-900 mb-3 text-sm">Devotional Don'ts</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-rose-950">
                  <li className="flex items-start gap-2"><span>•</span> Do not use mobile phones inside inner sanctum</li>
                  <li className="flex items-start gap-2"><span>•</span> Avoid leather belts/pouches in sanctum</li>
                  <li className="flex items-start gap-2"><span>•</span> No footwear inside temple prakaaram</li>
                  <li className="flex items-start gap-2"><span>•</span> Maintain peaceful silence during poojas</li>
                </ul>
              </div>
            </div>
          </section>

          {/* CTA */}
          <div className="text-center py-6 flex items-center justify-center gap-4">
            <Link to="/booking" className="px-6 py-3 bg-temple-maroon text-amber-100 font-semibold rounded-xl hover:bg-amber-950 transition shadow-md text-sm">
              Book Seva Online →
            </Link>
            <Link to="/contact" className="px-6 py-3 bg-white border border-amber-300 text-stone-700 font-semibold rounded-xl hover:bg-amber-50 transition shadow-sm text-sm">
              Contact Temple Office
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}