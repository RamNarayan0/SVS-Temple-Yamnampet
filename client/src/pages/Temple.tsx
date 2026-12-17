import React from 'react';
import { Link } from 'react-router-dom';
import { BrassDeepam, SacredLotus, SacredMantraBanner } from '../components/ui/TempleMotifs';

export default function Temple() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Header Banner */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-semibold mb-2 shadow-sm">
          <BrassDeepam className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
          <span>శ్రీ గోదా సమేత మన్నార్ రంగనాయక స్వామి & శ్రీ వేంకటేశ్వర స్వామి దివ్య క్షేత్రం</span>
          <BrassDeepam className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-temple-maroon mt-1">
          Sri Ranganatha Swamy Temple
        </h1>
        <p className="text-base sm:text-lg text-amber-800/90 font-serif mt-2">
          Yamnampet & Edulabad, Ghatkesar • Revered as "Uttara Srivilliputhur" • 600+ Years Sacred Heritage
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://www.instagram.com/sriranganadhaswamytemple/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-stone-900 text-amber-200 text-xs font-semibold hover:bg-stone-800 transition shadow"
          >
            <span>📸 Official Instagram: @sriranganadhaswamytemple</span>
            <span>↗</span>
          </a>
          <a
            href="https://www.youtube.com/watch?v=j7ZShX2P9ew"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition shadow"
          >
            <span>▶ Official YouTube Devotional Chants</span>
            <span>↗</span>
          </a>
        </div>
      </div>

      <div className="space-y-8">
        {/* Core Sthala Puranam: "Uttara Srivilliputhur" & Gajula Andalamma */}
        <section className="bg-gradient-to-br from-amber-50/80 via-white to-orange-50/60 rounded-3xl p-6 sm:p-9 border-2 border-amber-300 shadow-md">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🌸</span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-temple-maroon">
                "Uttara Srivilliputhur" — Sacred Sthala Puranam
              </h2>
              <p className="text-xs sm:text-sm text-amber-800 font-serif">
                ఉత్తర శ్రీవిల్లిపుత్తూరు • గాజుల ఆండాళమ్మ & మన్నార్ రంగనాయక స్వామి దివ్య లీల
              </p>
            </div>
          </div>

          <p className="text-stone-700 leading-relaxed text-sm sm:text-base mb-4">
            This ancient Kshetram is celebrated across Telangana as **"Uttara Srivilliputhur"** (the Srivilliputhur of the North). It is one of the extremely rare and venerated shrines in India where Goddess **Goda Devi (Sri Andal Thayar)** is worshipped as *Swayambhu* alongside Lord **Sri Mannar Ranganayaka Swamy**.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
            <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-sm">
              <h3 className="font-serif font-bold text-temple-maroon text-base mb-2 flex items-center gap-2">
                <span>📿</span> Gajula Andalamma (గాజుల ఆండాళమ్మ)
              </h3>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                According to holy legend, Goddess Andal appeared here as a divine maiden to receive colorful glass bangles. To this day, devotees offering glass bangles to Andalamma are blessed with speedy marriage (Kalyana Yoga Prapthi) and harmonious family bliss.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-sm">
              <h3 className="font-serif font-bold text-temple-maroon text-base mb-2 flex items-center gap-2">
                <span>🕉️</span> Divine Murti of Sri Mannar Ranganatha
              </h3>
              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                The deity of Lord Ranganayaka Swamy features a unique posture with a gentle sacred bend, signifying the Lord hastening with immense divine affection to unite with Goddess Goda Devi in celestial matrimony.
              </p>
            </div>
          </div>
        </section>

        {/* 600-Year History & Appalacharya Heritage */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-sm">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-temple-maroon mb-4 flex items-center gap-2">
            🏛️ 600+ Years Historic Heritage & Appalacharya Lineage
          </h2>
          <p className="text-stone-700 leading-relaxed text-sm sm:text-base mb-4">
            Historical records trace the temple's origins to the 15th–16th century pre-Mughal period when the region was celebrated as *Rayapuram*. The consecrated shrine was established by the revered saint **Appalacharya Appanna Iyengar**, whose descendants and hereditary Archakas have preserved the sacred Vaikhanasa Agama traditions across uninterrupted generations.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <span className="text-2xl">🌊</span>
              <h3 className="font-serif font-bold text-temple-maroon text-sm mt-1">Lakshminarayana Sarovaram</h3>
              <p className="text-stone-600 text-xs mt-1">Situated alongside the sacred reservoir, providing tranquil spiritual calm.</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <span className="text-2xl">🪔</span>
              <h3 className="font-serif font-bold text-temple-maroon text-sm mt-1">Vaikhanasa Agama Vidhi</h3>
              <p className="text-stone-600 text-xs mt-1">Daily Panchamrutha Abhishekam, Suprabhatham, and Sahasranama Archana.</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <span className="text-2xl">🚩</span>
              <h3 className="font-serif font-bold text-temple-maroon text-sm mt-1">Community Devotee Trust</h3>
              <p className="text-stone-600 text-xs mt-1">Historic prakaaram and amenities actively maintained by devotee committee.</p>
            </div>
          </div>
        </section>

        {/* Spiritual Leadership, Peethadhipathis & Archaka Parivaram */}
        <section className="bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 text-amber-100 rounded-3xl p-6 sm:p-9 border border-amber-500/40 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center font-bold text-xl shadow">
              👑
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-100">
                Spiritual Leadership, Peethadhipathis & Archaka Parivaram
              </h2>
              <p className="text-xs sm:text-sm text-amber-300 font-serif">
                పీఠాధిపతులు, వేద పండితులు, ప్రధానార్చకులు మరియు ఆలయ ధర్మకర్త మండలి
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Peethadhipathi & Acharyas */}
            <div className="bg-stone-950/70 rounded-2xl p-5 border border-amber-500/30 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/20 px-2.5 py-0.5 rounded-full">
                  Spiritual Guidance
                </span>
                <h3 className="font-serif font-bold text-amber-200 text-base mt-2">
                  Revered Peethadhipathis
                </h3>
                <p className="text-xs text-amber-300/80 font-serif mb-2">పీఠాధిపతుల మంగళాశాసనాలు</p>
                <p className="text-white/70 text-xs leading-relaxed">
                  Sacred blessings and Margadarshanam graced by esteemed Jagadgurus & visiting Peethadhipathis (including Kashi Peethadhipathi) during holy Brahmotsavams and Varalakshmi Vratam.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 text-xs font-semibold text-amber-400">
                ✨ Sri Vaishnava Sampradayam
              </div>
            </div>

            {/* Head Priest / Archaka */}
            <div className="bg-stone-950/70 rounded-2xl p-5 border border-amber-500/30 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/20 px-2.5 py-0.5 rounded-full">
                  Sanctum Kainkaryam
                </span>
                <h3 className="font-serif font-bold text-amber-200 text-base mt-2">
                  Pradhana Archaka & Veda Panditas
                </h3>
                <p className="text-xs text-amber-300/80 font-serif mb-2">ప్రధానార్చకులు & ఆగమ వేద పండితులు</p>
                <p className="text-white/70 text-xs leading-relaxed">
                  Hereditary archakas dedicated to the daily nitya kainkaryams, dawn Suprabhatham, Archana, Abhishekam, and Homams strictly adhering to Sastra vidhi.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 text-xs font-semibold text-amber-400">
                🔔 Daily Nitya Pooja & Sevas
              </div>
            </div>

            {/* Trust & Devotee Committee */}
            <div className="bg-stone-950/70 rounded-2xl p-5 border border-amber-500/30 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/20 px-2.5 py-0.5 rounded-full">
                  Administration
                </span>
                <h3 className="font-serif font-bold text-amber-200 text-base mt-2">
                  Dharmakartha & Seva Trust
                </h3>
                <p className="text-xs text-amber-300/80 font-serif mb-2">ఆలయ ధర్మకర్తలు & సేవా కమిటీ</p>
                <p className="text-white/70 text-xs leading-relaxed">
                  Devotee committee managing seva bookings, Annadanam distribution, pilgrim amenities, and annual Brahmotsavam celebrations.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 text-xs font-semibold text-amber-400">
                🤝 Devotee Trust & Seva
              </div>
            </div>
          </div>
        </section>

        {/* Sanctums Inside the Temple Complex */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-sm">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-temple-maroon mb-4 flex items-center gap-2">
            🕉️ Sacred Sannidhis (Sub-Shrines) inside the Kshetram
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
              <span className="text-2xl">👑</span>
              <h3 className="font-serif font-bold text-temple-maroon text-sm mt-1">Lord Sri Ranganatha</h3>
              <p className="text-stone-600 text-xs mt-1">Presiding deity in divine Yoga Nidra on Adisesha.</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
              <span className="text-2xl">🌸</span>
              <h3 className="font-serif font-bold text-temple-maroon text-sm mt-1">Sri Goda Devi (Andal)</h3>
              <p className="text-stone-600 text-xs mt-1">Swayambhu Goddess bestowing marriage & prosperity.</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
              <span className="text-2xl">✨</span>
              <h3 className="font-serif font-bold text-temple-maroon text-sm mt-1">Lord Venkateswara</h3>
              <p className="text-stone-600 text-xs mt-1">Lord of the Seven Hills with Sri Padmavathi Devi.</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
              <span className="text-2xl">🚩</span>
              <h3 className="font-serif font-bold text-temple-maroon text-sm mt-1">Swayambhu Hanuman</h3>
              <p className="text-stone-600 text-xs mt-1">Protector deity dispelling fears and obstacles.</p>
            </div>
          </div>
        </section>

        {/* Timings, Actions & Contact */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-serif font-bold text-temple-maroon">
              Plan Your Darshan & Special Sevas
            </h2>
            <p className="text-stone-600 text-sm mt-1">
              Morning Darshan: 05:30 AM – 12:30 PM | Evening Darshan: 04:30 PM – 08:30 PM
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/booking" className="px-5 py-2.5 bg-temple-maroon text-amber-100 font-bold text-xs sm:text-sm rounded-xl hover:bg-amber-950 transition shadow">
              🌸 Book Seva Pass
            </Link>
            <Link to="/contact" className="px-5 py-2.5 bg-stone-100 text-stone-800 font-medium text-xs sm:text-sm rounded-xl hover:bg-stone-200 transition">
              📞 Contact Priest
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}