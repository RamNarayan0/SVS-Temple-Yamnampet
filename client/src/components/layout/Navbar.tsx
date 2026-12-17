import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { NAV_LINKS } from '../../lib/constants';
import { youtubeAudio } from '../../lib/youtubeAudio';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  React.useEffect(() => {
    return youtubeAudio.subscribe(setIsAudioPlaying);
  }, []);

  const handleToggleAudio = () => {
    youtubeAudio.toggle();
  };

  return (
    <header className="sticky top-0 z-50 bg-temple-maroon text-white shadow-lg">
      {/* Top bar */}
      <div className="bg-temple-maroon/90 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="hidden md:inline text-temple-gold font-medium tracking-wider whitespace-nowrap">ॐ శ్రీ రంగనాథాయ నమః</span>
            <a
              href="https://www.instagram.com/sriranganadhaswamytemple/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1 text-xs text-amber-200/90 hover:text-white transition whitespace-nowrap"
              title="Official Instagram Page"
            >
              <span>📸</span>
              <span>@sriranganadhaswamytemple</span>
            </a>
            <button
              onClick={handleToggleAudio}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer whitespace-nowrap shrink-0 ${
                isAudioPlaying
                  ? 'bg-amber-400 text-stone-950 border-amber-300 font-bold animate-pulse shadow-sm'
                  : 'bg-amber-400/20 text-amber-200 hover:bg-amber-400/30 border-amber-400/40'
              }`}
              title={isAudioPlaying ? 'Pause Om Namo Venkatesaya' : 'Play Om Namo Venkatesaya Chanting'}
            >
              <span>{isAudioPlaying ? '⏸' : '🔔'}</span>
              <span>Om Namo Venkatesaya</span>
            </button>
          </div>
          <div className="flex items-center gap-3 shrink-0 whitespace-nowrap">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/account" className="hidden sm:inline text-white/90 hover:text-temple-gold transition font-medium">
                  🙏 {user.name}
                </Link>
                {isAdmin && <Link to="/admin" className="text-temple-gold font-semibold hover:text-white transition">Admin</Link>}
                <Link to="/my-bookings" className="text-white/80 hover:text-white transition">My Bookings</Link>
                <Link to="/account" className="text-white/80 hover:text-white transition">Account</Link>
                <button onClick={logout} className="text-white/60 hover:text-white transition">Logout</button>
              </div>
            ) : (
              <Link to="/auth" className="text-white/80 hover:text-white transition">Login / Register</Link>
            )}
          </div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Temple Name */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-temple-gold rounded-full flex items-center justify-center text-temple-maroon font-bold text-lg shadow">🙏</div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-white font-serif">Sri Ranganatha Swamy</h1>
              <p className="text-xs text-temple-gold/90 tracking-wider">TEMPLE • DIVYA KSHETRAM</p>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  location.pathname === link.path 
                    ? 'bg-white/20 text-white' 
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Book Seva CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/booking"
              className="px-5 py-2 bg-temple-gold text-temple-maroon font-semibold rounded-lg hover:bg-yellow-400 transition-colors shadow-md"
            >
              Book Seva
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 text-white hover:bg-white/10 rounded-lg transition"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden pb-4 border-t border-white/10 mt-1">
            <div className="flex flex-col gap-1 pt-3">
              {NAV_LINKS.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.path 
                      ? 'bg-white/20 text-white' 
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <>
                  <Link
                    to="/my-bookings"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-white/80 hover:bg-white/10"
                  >
                    My Bookings
                  </Link>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-white/80 hover:bg-white/10"
                  >
                    Account Dashboard
                  </Link>
                </>
              )}
              <Link
                to="/booking"
                onClick={() => setMobileOpen(false)}
                className="mx-4 mt-3 px-5 py-3 bg-temple-gold text-temple-maroon font-semibold rounded-lg text-center shadow-md"
              >
                Book Seva
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}