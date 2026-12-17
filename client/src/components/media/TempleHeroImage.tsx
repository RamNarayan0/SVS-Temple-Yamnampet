import React from 'react';
import SafeImage from './SafeImage';

interface TempleHeroImageProps {
  src?: string;
  fallbackSrc?: string;
  alt?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function TempleHeroImage({
  src = '/media/photos/bright_temple_hero_1.jpg',
  fallbackSrc = '/media/photos/bright_ranganatha_srirangam.jpg',
  alt = 'Sri Ranganatha Swamy Temple Majestic Raja Gopuram & Sanctum',
  className = '',
  children,
}: TempleHeroImageProps) {
  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      {/* Background Bright High-Resolution Temple Photograph */}
      <div className="absolute inset-0 z-0">
        <SafeImage
          src={src}
          fallbackSrc={fallbackSrc}
          context="hero"
          alt={alt}
          loading="eager"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000 motion-reduce:scale-100 filter brightness-105 contrast-105 saturate-115"
          showPendingBadge={false}
        />
        {/* Luminous, Bright Devotional Overlay (keeps photo vibrant while ensuring sharp text contrast) */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-900/40 to-stone-900/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/60 via-transparent to-stone-950/60" />
        <div className="absolute inset-0 bg-amber-500/10 mix-blend-color-dodge pointer-events-none" />
      </div>

      {/* Decorative Gold Header Top Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent z-10" />

      {/* Foreground Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
