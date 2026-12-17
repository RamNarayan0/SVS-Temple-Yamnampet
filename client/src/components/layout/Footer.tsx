import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-temple-maroon text-white/80">
      {/* Decorative border */}
      <div className="h-1 bg-gradient-to-r from-temple-gold via-temple-saffron to-temple-gold" />

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Temple Info */}
          <div>
            <h3 className="text-temple-gold font-bold text-lg mb-1 font-serif">Sri Ranganatha Swamy Temple</h3>
            <p className="text-xs text-amber-200/90 font-telugu mb-3">శ్రీ రంగనాథ స్వామి వారి దివ్య క్షేత్రం</p>
            <p className="text-xs text-white/70 leading-relaxed mb-3">
              Official digital devotional portal for seva booking, daily darshan timings, sacred soundscapes, and temple celebrations.
            </p>
            <a
              href="https://www.instagram.com/sriranganadhaswamytemple/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-amber-200 transition border border-white/10"
            >
              <span>📸</span>
              <span>Instagram: @sriranganadhaswamytemple</span>
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-3 text-white">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm">
              <Link to="/sevas" className="hover:text-temple-gold transition">Sevas & Rituals</Link>
              <Link to="/darshan" className="hover:text-temple-gold transition">Darshan Timings</Link>
              <Link to="/festivals" className="hover:text-temple-gold transition">Festivals & Brahmotsavams</Link>
              <Link to="/booking" className="hover:text-temple-gold transition">Book Seva Slot</Link>
              <Link to="/donate" className="hover:text-temple-gold transition">Annadanam & E-Hundi</Link>
            </div>
          </div>

          {/* Visitor Info */}
          <div>
            <h4 className="font-semibold mb-3 text-white">Devotee Information</h4>
            <div className="flex flex-col gap-2 text-sm">
              <Link to="/visit" className="hover:text-temple-gold transition">Plan Your Visit</Link>
              <Link to="/gallery" className="hover:text-temple-gold transition">Official Gallery & Videos</Link>
              <Link to="/faq" className="hover:text-temple-gold transition">Devotee FAQs</Link>
              <Link to="/contact" className="hover:text-temple-gold transition">Temple Contact</Link>
            </div>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className="font-semibold mb-3 text-white">Sanctum & Contact</h4>
            <div className="text-sm text-white/70 space-y-2">
              <p>📍 Sri Ranganatha Swamy Temple Complex</p>
              <p>📞 +91 98765 43210</p>
              <p>✉️ contact@sriranganadhaswamytemple.org</p>
              <p className="text-xs text-amber-300/80 pt-1 font-serif">
                🎵 Devotional Chanting: "॥ ॐ నమో వేంకటేశాయ ॥ Om Namo Venkatesaya"
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Sri Ranganatha Swamy Temple. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-white/80 transition">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white/80 transition">Terms of Service</Link>
            <Link to="/accessibility" className="hover:text-white/80 transition">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
