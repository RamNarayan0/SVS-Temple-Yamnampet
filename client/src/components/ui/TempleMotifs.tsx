import React from 'react';

/**
 * Traditional Brass Deepam Icon
 */
export function BrassDeepam({ className = "w-6 h-6 text-temple-gold" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C12 4.5 9.5 7 9.5 9.5C9.5 10.9 10.6 12 12 12C13.4 12 14.5 10.9 14.5 9.5C14.5 7 12 2 12 2Z" fill="#F59E0B" />
      <path d="M4 14C4 17.3 7.6 20 12 20C16.4 20 20 17.3 20 14H4Z" fill="#D97706" />
      <rect x="10.5" y="20" width="3" height="3" rx="0.5" fill="#B45309" />
    </svg>
  );
}

/**
 * Sacred Lotus Flower Icon
 */
export function SacredLotus({ className = "w-6 h-6 text-temple-gold" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <path d="M12 3C10.5 6 8.5 8 5.5 9C8.5 10 10.5 13 12 18C13.5 13 15.5 10 18.5 9C15.5 8 13.5 6 12 3Z" fill="#F59E0B" fillOpacity="0.3" />
      <path d="M12 11C10 13 7.5 14 4.5 14C7.5 16 10 17.5 12 21C14 17.5 16.5 16 19.5 14C16.5 14 14 13 12 11Z" fill="#D97706" fillOpacity="0.25" />
    </svg>
  );
}

/**
 * Temple Bell Icon
 */
export function TempleBell({ className = "w-6 h-6 text-temple-gold" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C10.3 2 9 3.3 9 5V6C6.8 6.5 5 8.5 5 11V16L3 18V19H21V18L19 16V11C19 8.5 17.2 6.5 15 6V5C15 3.3 13.7 2 12 2ZM10 21C10 22.1 10.9 23 12 23C13.1 23 14 22.1 14 21H10Z" />
    </svg>
  );
}

/**
 * Om Namo Venkatesaya Banner
 */
export function SacredMantraBanner({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-2 px-6 bg-gradient-to-r from-temple-maroon via-amber-900 to-temple-maroon text-temple-gold border-y border-amber-500/30 ${className}`}>
      <BrassDeepam className="w-5 h-5 animate-pulse shrink-0" />
      <span className="font-serif tracking-widest text-sm md:text-base font-semibold text-amber-100">
        ॥ ॐ నమో వేంకటేశాయ ॥ OM NAMO VENKATESAYA ॥
      </span>
      <BrassDeepam className="w-5 h-5 animate-pulse shrink-0" />
    </div>
  );
}

/**
 * Ornamental Section Divider
 */
export function DevotionalDivider({ title, subtitle }: { title?: string; subtitle?: string }) {
  return (
    <div className="flex flex-col items-center justify-center my-6 text-center">
      <div className="flex items-center gap-4 w-full max-w-md px-4">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="flex items-center gap-1 text-amber-500">
          <span className="text-xs">✦</span>
          <SacredLotus className="w-5 h-5 text-amber-600" />
          <span className="text-xs">✦</span>
        </div>
        <div className="flex-1 h-px bg-gradient-to-l from-transparent via-amber-400/60 to-transparent" />
      </div>
      {title && (
        <h3 className="mt-2 text-xl font-bold font-serif text-temple-maroon tracking-wide">
          {title}
        </h3>
      )}
      {subtitle && (
        <p className="text-xs text-amber-800/80 tracking-widest font-medium uppercase mt-0.5">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/**
 * Official Image / Placeholder Disclaimer Badge
 */
export function MediaDisclaimerBadge({ isOfficial = false, text }: { isOfficial?: boolean; text?: string }) {
  if (isOfficial) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-900/80 text-emerald-200 border border-emerald-500/40 backdrop-blur-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Official Temple Photograph
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-950/80 text-amber-200 border border-amber-500/40 backdrop-blur-sm">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      {text || 'Devotional illustration • Official photograph pending'}
    </span>
  );
}
