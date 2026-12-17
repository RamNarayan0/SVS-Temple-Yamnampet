import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { formatTime, formatCurrency, getStatusColor } from '../lib/utils';
import { QUICK_ACTIONS } from '../lib/constants';
import TempleHeroImage from '../components/media/TempleHeroImage';
import SevaImage from '../components/media/SevaImage';
import FestivalImage from '../components/media/FestivalImage';
import SafeImage from '../components/media/SafeImage';
import { BrassDeepam, SacredLotus, SacredMantraBanner, DevotionalDivider } from '../components/ui/TempleMotifs';
import { youtubeAudio } from '../lib/youtubeAudio';
import type { Seva, ScheduleEntry, Festival, Announcement } from '../types';

export default function Home() {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [sevas, setSevas] = useState<Seva[]>([]);
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [galleryPreview, setGalleryPreview] = useState<any[]>([]);

  useEffect(() => {
    api.get('/schedule/today').then(r => { if (r.data.success) setSchedule(r.data.data.schedule || []); }).catch(() => {});
    api.get('/sevas?featured=true&limit=6').then(r => { if (r.data.success) setSevas(r.data.data || []); }).catch(() => {});
    api.get('/festivals?status=UPCOMING').then(r => { if (r.data.success) setFestivals((r.data.data || []).slice(0, 3)); }).catch(() => {});
    api.get('/announcements').then(r => { if (r.data.success) setAnnouncements((r.data.data || []).slice(0, 3)); }).catch(() => {});
    api.get('/media/images?limit=6').then(r => { if (r.data.success && r.data.data.items) setGalleryPreview(r.data.data.items); }).catch(() => {});
  }, []);

  const archanaSeva = sevas.find(s => s.name.toLowerCase().includes('archana') || s.slug.includes('archana'));
  const suprabhathamSeva = sevas.find(s => s.name.toLowerCase().includes('suprabhath') || s.slug.includes('suprabhath'));

  return (
    <div className="bg-stone-50 text-stone-900 selection:bg-amber-200 selection:text-temple-maroon">
      {/* ===== HERO SECTION ===== */}
      <TempleHeroImage className="min-h-[580px] sm:min-h-[640px] flex items-center justify-center">
        <div className="relative max-w-5xl mx-auto px-4 pt-16 pb-24 sm:py-28 text-center text-white">
          {/* Devotional Crest */}
          <div className="inline-flex items-center justify-center gap-3 px-5 py-1.5 rounded-full bg-black/40 border border-amber-400/40 backdrop-blur-md mb-6 shadow-xl">
            <BrassDeepam className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-amber-200 text-xs sm:text-sm font-serif tracking-widest font-semibold">
              శ్రీ రంగనాథ స్వామి దివ్య క్షేత్రం
            </span>
            <BrassDeepam className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold font-serif tracking-tight text-amber-100 drop-shadow-md mb-2">
            Sri Ranganatha Swamy
          </h1>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light text-amber-200/90 font-serif mb-3 tracking-wide">
            Temple • Divya Kshetram
          </h2>
          <p className="text-sm sm:text-base text-amber-100/80 max-w-xl mx-auto font-sans leading-relaxed mb-6 drop-shadow">
            Experience the divine blessings, sacred daily sevas, and peaceful spiritual ambience of Lord Sri Ranganatha Swamy.
          </p>

          {/* Official Instagram Connection Pill */}
          <div className="mb-8">
            <a
              href="https://www.instagram.com/sriranganadhaswamytemple/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-semibold backdrop-blur-md transition shadow"
            >
              <span>📸 Official Instagram: @sriranganadhaswamytemple</span>
              <span>↗</span>
            </a>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/booking"
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 font-bold rounded-xl hover:from-amber-300 hover:to-amber-400 transition-all shadow-xl shadow-amber-500/20 text-base flex items-center justify-center gap-2.5"
            >
              <SacredLotus className="w-5 h-5 text-stone-950" />
              <span>Book Seva / Darshan</span>
            </Link>
            <Link
              to="/donate"
              className="w-full sm:w-auto px-8 py-3.5 bg-temple-maroon/90 text-amber-200 font-semibold rounded-xl hover:bg-temple-maroon transition-all border border-amber-500/40 text-base flex items-center justify-center gap-2.5 shadow-lg backdrop-blur-md"
            >
              <BrassDeepam className="w-5 h-5 text-amber-400" />
              <span>E-Hundi / Annadanam</span>
            </Link>
            <Link
              to="/visit"
              className="w-full sm:w-auto px-6 py-3.5 bg-white/10 text-white font-medium rounded-xl hover:bg-white/20 transition-all border border-white/20 text-base backdrop-blur-md"
            >
              Plan Your Visit
            </Link>
          </div>

          {/* Quick Devotional Audio Launcher */}
          <div className="mt-8 flex items-center justify-center">
            <button
              onClick={() => {
                youtubeAudio.toggle();
              }}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-black/60 hover:bg-black/80 border border-amber-400/70 text-amber-200 text-xs sm:text-sm font-medium transition backdrop-blur-md shadow-xl cursor-pointer hover:border-amber-300"
            >
              <BrassDeepam className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="font-serif">॥ ॐ నమో వేంకటేశాయ ॥ Play Devotional Soundtrack</span>
              <span className="text-amber-400 font-bold ml-1">▶</span>
            </button>
          </div>
        </div>
      </TempleHeroImage>

      {/* ===== SACRED MANTRA BANNER ===== */}
      <SacredMantraBanner />

      {/* ===== QUICK ACCESS TILES (AUTHENTIC TEMPLE PHOTOGRAPHY) ===== */}
      <section className="max-w-7xl mx-auto px-4 -mt-8 relative z-20 pb-10">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {QUICK_ACTIONS.map(action => (
            <Link
              key={action.title}
              to={action.path}
              className="group bg-white rounded-2xl p-3.5 sm:p-4 shadow-md hover:shadow-2xl border border-amber-200/80 hover:border-amber-400 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden shadow-md border-2 border-amber-300/80 group-hover:border-amber-500 shrink-0 bg-stone-900 group-hover:scale-105 transition-transform duration-300">
                  <img
                    src={action.image}
                    alt={action.title}
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
                <span className="w-6 h-6 rounded-full bg-amber-50 group-hover:bg-temple-maroon text-temple-maroon group-hover:text-amber-200 flex items-center justify-center text-xs font-bold transition-all shrink-0 mt-1 shadow-sm">
                  →
                </span>
              </div>
              <div>
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <h3 className="font-serif font-bold text-temple-maroon text-sm sm:text-base group-hover:text-amber-700 transition-colors">
                    {action.title}
                  </h3>
                  {action.titleTe && (
                    <span className="text-[11px] text-amber-800 font-telugu font-semibold opacity-90">
                      ({action.titleTe})
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed font-sans">
                  {action.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== ARCHANA & SUPRABHATHAM DEDICATED SPOTLIGHTS ===== */}
      <section className="py-10 bg-gradient-to-b from-amber-50/50 to-stone-50">
        <div className="max-w-7xl mx-auto px-4">
          <DevotionalDivider title="Sacred Daily Seva Highlights" subtitle="Pradhana Sevas & Divine Rituals" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Archana Feature Card */}
            <div className="bg-white rounded-3xl shadow-lg border border-amber-200 overflow-hidden flex flex-col group hover:shadow-2xl transition duration-300">
              <div className="relative h-56 sm:h-64 overflow-hidden">
                <SevaImage
                  sevaName="Archana & Sahasranama Pooja"
                  slug="archana"
                  aspectRatio="video"
                  className="w-full h-full group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="px-3 py-1 bg-amber-500/90 text-stone-950 font-bold text-xs rounded-full uppercase tracking-wider">
                    Daily Archana
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-amber-100 mt-1">
                    Archana & Sahasranama Aradhana
                  </h3>
                  <p className="text-xs text-amber-200/80 font-telugu">అర్చన మరియు సహస్రనామ పూజ</p>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-stone-700 text-sm leading-relaxed">
                    Recitation of the sacred 108 or 1008 holy names of Lord Sri Venkateswara with fragrant Tulasi and auspicious fresh flower offerings.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mt-4 text-xs text-stone-600 bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/50">
                    <div>
                      <span className="font-semibold text-stone-900 block">Timings:</span>
                      08:00 AM • 06:30 PM
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900 block">Dress Code:</span>
                      Traditional Attire
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-stone-100">
                  <div>
                    <span className="text-xs text-stone-500 block">Offering</span>
                    <span className="text-lg font-bold text-amber-700">₹100 / Devotee</span>
                  </div>
                  <Link
                    to={archanaSeva ? `/sevas/${archanaSeva.slug}` : '/booking'}
                    className="px-5 py-2.5 bg-temple-maroon text-amber-100 font-semibold rounded-xl hover:bg-amber-900 transition shadow-md text-sm"
                  >
                    Book Archana →
                  </Link>
                </div>
              </div>
            </div>

            {/* Suprabhatham Feature Card */}
            <div className="bg-white rounded-3xl shadow-lg border border-amber-200 overflow-hidden flex flex-col group hover:shadow-2xl transition duration-300">
              <div className="relative h-56 sm:h-64 overflow-hidden">
                <SevaImage
                  sevaName="Suprabhatha Seva"
                  slug="suprabhatham"
                  aspectRatio="video"
                  className="w-full h-full group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="px-3 py-1 bg-amber-500/90 text-stone-950 font-bold text-xs rounded-full uppercase tracking-wider">
                    Dawn Seva
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-amber-100 mt-1">
                    Suprabhatha Seva
                  </h3>
                  <p className="text-xs text-amber-200/80 font-telugu">సుప్రభాత సేవ</p>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-stone-700 text-sm leading-relaxed">
                    The auspicious early-morning awakening hymn sung to the Lord with illuminated brass lamps, Vedic chanting, and deep spiritual serenity.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mt-4 text-xs text-stone-600 bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/50">
                    <div>
                      <span className="font-semibold text-stone-900 block">Timings:</span>
                      05:30 AM Daily
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900 block">Reporting:</span>
                      05:15 AM at Sanctum
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-stone-100">
                  <div>
                    <span className="text-xs text-stone-500 block">Mode</span>
                    <span className="text-lg font-bold text-amber-700">Free / Registered</span>
                  </div>
                  <Link
                    to={suprabhathamSeva ? `/sevas/${suprabhathamSeva.slug}` : '/booking'}
                    className="px-5 py-2.5 bg-temple-maroon text-amber-100 font-semibold rounded-xl hover:bg-amber-900 transition shadow-md text-sm"
                  >
                    Reserve Slot →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TODAY'S SCHEDULE ===== */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <DevotionalDivider title="Today at the Temple" subtitle="Daily Schedule & Timings" />

          {schedule.length > 0 ? (
            <div className="bg-amber-50/40 rounded-2xl p-6 border border-amber-200/70 shadow-sm mt-4">
              <div className="space-y-0">
                {schedule.map((item, i) => (
                  <div key={item.id || i} className="flex items-center gap-4 py-3.5 border-b border-amber-200/40 last:border-0">
                    <BrassDeepam className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-temple-maroon font-mono font-bold text-sm w-24">{formatTime(item.start_time)}</span>
                    <span className="text-stone-800 font-medium">{item.event_name}</span>
                    {item.event_name_te && <span className="text-amber-800/60 font-telugu text-sm ml-auto hidden sm:block">{item.event_name_te}</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-center text-stone-500 py-6">Daily schedule will be updated shortly.</p>
          )}

          <div className="text-center mt-6">
            <Link to="/visit" className="text-temple-maroon font-semibold hover:text-amber-700 transition">
              View Full Temple Routine & Schedule →
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FEATURED SEVAS CATALOG ===== */}
      <section className="py-12 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4">
          <DevotionalDivider title="Featured Sevas & Poojas" subtitle="Participate in Divine Worship" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {sevas.map(seva => (
              <div key={seva.id} className="bg-white rounded-2xl shadow-sm border border-amber-200/70 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col group">
                <div className="h-44 relative overflow-hidden">
                  <SevaImage
                    src={seva.image_url}
                    sevaName={seva.name}
                    slug={seva.slug}
                    aspectRatio="video"
                    className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-stone-900/80 backdrop-blur-md px-3 py-1 rounded-full text-[11px] text-amber-200 font-serif font-medium border border-amber-500/30">
                    {seva.category?.replace('_', ' ') || 'Daily Seva'}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-temple-maroon text-lg group-hover:text-amber-700 transition">
                      {seva.name}
                    </h3>
                    {seva.name_te && <p className="text-xs text-amber-800/80 font-telugu mt-0.5">{seva.name_te}</p>}
                    <p className="text-xs text-stone-600 mt-2.5 line-clamp-2 leading-relaxed">{seva.description}</p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-stone-400 block text-[10px] uppercase tracking-wider">Offering / Dakshina</span>
                      <span className="font-semibold text-stone-800">
                        {seva.price > 0 ? formatCurrency(seva.price) : 'Complimentary / Free'}
                      </span>
                    </div>
                    <Link
                      to={`/sevas/${seva.slug}`}
                      className="px-3.5 py-1.5 bg-temple-maroon text-amber-100 font-medium rounded-lg hover:bg-amber-950 transition text-xs shadow-sm"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/sevas" className="inline-flex items-center gap-2 px-8 py-3 bg-temple-maroon text-amber-100 font-semibold rounded-xl hover:bg-amber-950 transition shadow-md">
              <span>View All Sevas & Poojas</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== UPCOMING FESTIVALS ===== */}
      {festivals.length > 0 && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <DevotionalDivider title="Temple Festivals & Utsavams" subtitle="Sacred Celebrations" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
              {festivals.map(fest => (
                <Link
                  key={fest.id}
                  to={`/festivals/${fest.slug}`}
                  className="bg-stone-50 rounded-2xl border border-amber-200/80 overflow-hidden hover:shadow-xl transition group flex flex-col"
                >
                  <div className="h-44 relative overflow-hidden">
                    <FestivalImage
                      src={fest.image_url}
                      festivalName={fest.name}
                      aspectRatio="video"
                      className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full shadow ${getStatusColor(fest.status)}`}>
                        {fest.status}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif font-bold text-temple-maroon text-lg group-hover:text-amber-700 transition">
                        {fest.name}
                      </h3>
                      {fest.name_te && <p className="text-xs text-amber-800/70 font-telugu">{fest.name_te}</p>}
                      <p className="text-xs font-semibold text-amber-600 mt-2">
                        📅 {fest.start_date} {fest.end_date !== fest.start_date && `to ${fest.end_date}`}
                      </p>
                      <p className="text-xs text-stone-600 mt-2 line-clamp-2">{fest.description}</p>
                    </div>
                    <span className="text-xs font-semibold text-temple-maroon mt-4 inline-block group-hover:text-amber-700">
                      Festival Schedule →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== GALLERY PREVIEW ===== */}
      <section className="py-12 bg-gradient-to-b from-stone-50 to-amber-50/40">
        <div className="max-w-7xl mx-auto px-4">
          <DevotionalDivider title="Sacred Temple Gallery" subtitle="Glimpses of the Sanctum & Shrines" />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
            {(galleryPreview.length > 0 ? galleryPreview : [1, 2, 3, 4, 5, 6]).map((item: any, idx: number) => (
              <div key={item.id || idx} className="group relative rounded-xl overflow-hidden aspect-square shadow-sm border border-amber-200">
                <SafeImage
                  src={item.thumbnailUrl || item.imageUrl}
                  context="gallery"
                  alt={item.altText || 'Temple sacred moment'}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2 text-center text-white text-xs">
                  {item.caption || 'Sacred View'}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-6">
            <Link to="/gallery" className="text-temple-maroon font-semibold hover:text-amber-700 transition">
              Explore Full Temple Photo Gallery →
            </Link>
          </div>
        </div>
      </section>

      {/* ===== TEMPLE INTRO & ARCHITECTURE ===== */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-amber-200">
              <SafeImage
                context="visit"
                alt="Sri Venkateswara Swamy Temple Sanctum Architecture"
                className="w-full h-80 object-cover"
                showPendingBadge={true}
              />
            </div>
            <div>
              <span className="text-amber-600 text-xs font-serif font-bold uppercase tracking-widest">
                Sacred Pilgrimage
              </span>
              <h2 className="text-3xl font-serif font-bold text-temple-maroon mt-1 mb-4">
                Sri Ranganatha Swamy Temple
              </h2>
              <p className="text-stone-700 leading-relaxed text-sm">
                This sacred shrine is consecrated for the worship of Lord Sri Ranganatha Swamy. Devotees visit for traditional darshan, daily archanas, suprabhatha seva, and auspicious family poojas in a serene devotional atmosphere.
              </p>
              
              {/* Peethadhipathi & Archaka Highlight */}
              <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-stone-700">
                <span className="font-bold text-temple-maroon flex items-center gap-1.5 mb-1 font-serif">
                  <span>👑</span> పీఠాధిపతులు & ప్రధానార్చక బృందం
                </span>
                Blessed by visiting Peethadhipathis and guided by traditional Vaikhanasa Agama Archakas and Dharmakartha Seva Trust.
              </div>

              <div className="flex items-center gap-4 mt-6">
                <Link
                  to="/temple"
                  className="px-6 py-2.5 bg-temple-maroon text-white font-medium rounded-xl hover:bg-amber-900 transition shadow"
                >
                  Temple History & Lineage
                </Link>
                <Link
                  to="/visit"
                  className="px-6 py-2.5 bg-stone-100 text-stone-800 font-medium rounded-xl hover:bg-stone-200 transition"
                >
                  Directions & Route
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== LATEST ANNOUNCEMENTS ===== */}
      {announcements.length > 0 && (
        <section className="py-12 bg-amber-50/50">
          <div className="max-w-4xl mx-auto px-4">
            <DevotionalDivider title="Temple Notices & Updates" subtitle="Official Announcements" />
            <div className="space-y-3 mt-4">
              {announcements.map(ann => (
                <div key={ann.id} className="bg-white rounded-2xl p-5 border border-amber-200/70 shadow-sm flex items-start gap-4">
                  <span className="text-2xl">{ann.is_pinned ? '📌' : '📢'}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-temple-maroon">{ann.title}</h3>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full ${getStatusColor(ann.priority)}`}>
                        {ann.priority}
                      </span>
                    </div>
                    {ann.title_te && <p className="text-xs text-amber-800/70 font-telugu mt-0.5">{ann.title_te}</p>}
                    <p className="text-xs text-stone-600 mt-2 leading-relaxed">{ann.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== PLAN YOUR VISIT CTA ===== */}
      <section className="py-14 bg-gradient-to-r from-stone-950 via-temple-maroon to-stone-950 text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <BrassDeepam className="w-8 h-8 text-amber-400 mx-auto mb-3" />
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-amber-100 mb-3">
            Plan Your Divine Darshan & Pilgrimage
          </h2>
          <p className="text-amber-200/80 text-sm max-w-lg mx-auto mb-8">
            Check sanctum timings, dress codes, bus routes from Secunderabad/Uppal, and seva booking guidelines for a peaceful darshan.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/visit"
              className="px-8 py-3 bg-amber-400 text-stone-950 font-bold rounded-xl hover:bg-amber-300 transition shadow-lg"
            >
              Visitor Guidelines & Route
            </Link>
            <Link
              to="/contact"
              className="px-8 py-3 bg-white/10 text-white font-medium rounded-xl hover:bg-white/20 transition border border-white/20"
            >
              Contact Temple Office
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}