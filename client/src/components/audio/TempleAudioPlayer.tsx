import React, { useState, useEffect, useRef } from 'react';
import { youtubeAudio } from '../../lib/youtubeAudio';

export default function TempleAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    if (iframeRef.current) {
      youtubeAudio.registerIFrame(iframeRef.current);
    }
    const unsubscribe = youtubeAudio.subscribe((playing) => {
      setIsPlaying(playing);
      setIsMuted(youtubeAudio.isMuted());
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const handleTogglePlay = () => {
    youtubeAudio.toggle();
  };

  const handleToggleMute = () => {
    youtubeAudio.toggleMute();
  };

  return (
    <div
      role="region"
      aria-label="Devotional Audio Player"
      className="fixed bottom-3 right-3 z-30 select-none print:hidden font-sans"
    >
      {/* Hidden YouTube IFrame Audio Engine (Video ID: j7ZShX2P9ew) */}
      <iframe
        ref={iframeRef}
        id="temple-youtube-audio"
        src={`https://www.youtube-nocookie.com/embed/${youtubeAudio.getVideoId()}?enablejsapi=1&origin=${encodeURIComponent(
          window.location.origin
        )}&loop=1&playlist=${youtubeAudio.getVideoId()}`}
        title="Om Namo Venkatesaya YouTube Soundtrack"
        allow="autoplay; encrypted-media"
        className="hidden"
      />

      {/* Floating Devotional Audio Dock (hidden on narrow mobile where top Navbar + Hero already have audio controls) */}
      <div className="hidden sm:flex items-center gap-2.5 bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 text-amber-100 px-3.5 py-1.5 rounded-full shadow-xl border border-amber-500/50 backdrop-blur-md">
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition cursor-pointer ${
            isPlaying
              ? 'bg-amber-400 text-stone-950 font-bold animate-pulse shadow-md'
              : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
          }`}
          title={isPlaying ? 'Pause Om Namo Venkatesaya' : 'Play Om Namo Venkatesaya Chanting'}
          aria-label={isPlaying ? 'Pause Devotional Audio' : 'Play Devotional Audio'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        <div className="flex flex-col pr-1 cursor-pointer" onClick={handleTogglePlay}>
          <span className="text-xs font-serif font-bold text-amber-100 flex items-center gap-1.5 leading-none">
            <span>Om Namo Venkatesaya</span>
            {isPlaying && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
          </span>
          <span className="text-[10px] text-amber-300/80 font-telugu leading-tight mt-0.5">
            భక్తి శ్రవణం • YouTube Official
          </span>
        </div>

        {isPlaying && (
          <button
            type="button"
            onClick={handleToggleMute}
            className="text-xs text-amber-300 hover:text-amber-100 transition px-1.5 py-0.5 rounded cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        )}
      </div>
    </div>
  );
}
