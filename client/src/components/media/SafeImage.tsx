import React, { useState, useEffect } from 'react';
import {
  DEFAULT_MEDIA_FALLBACKS,
  MediaFallbackConfig,
  logMediaFailure,
  isUrlKnownFailed,
  isAuthenticTempleImage,
} from '../../lib/mediaConfig';

export interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  fallbackSrc?: string;
  context?: keyof MediaFallbackConfig;
  alt: string;
  className?: string;
  showPendingBadge?: boolean;
  isOfficial?: boolean;
  aspectRatio?: 'video' | 'square' | 'portrait' | 'wide' | 'auto';
}

export default function SafeImage({
  src,
  fallbackSrc,
  context = 'default',
  alt,
  className = '',
  showPendingBadge = false,
  isOfficial = false,
  aspectRatio = 'auto',
  ...restProps
}: SafeImageProps) {
  const initialContextFallback = DEFAULT_MEDIA_FALLBACKS[context] || DEFAULT_MEDIA_FALLBACKS.default;

  const getStartingSrc = () => {
    // Only accept authenticated temple images; if it's generic stock or unknown, use purposeful devotional artwork
    if (src && isAuthenticTempleImage(src) && !isUrlKnownFailed(src)) {
      return src;
    }
    if (fallbackSrc && isAuthenticTempleImage(fallbackSrc) && !isUrlKnownFailed(fallbackSrc)) {
      return fallbackSrc;
    }
    return initialContextFallback;
  };

  const [currentSrc, setCurrentSrc] = useState<string>(getStartingSrc);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    const nextSrc = getStartingSrc();
    setCurrentSrc(nextSrc);
    setLoaded(false);
  }, [src, fallbackSrc, context]);

  const handleError = () => {
    if (currentSrc === src && src) {
      logMediaFailure(src, 'IMAGE', 'HTTP_404_OR_CORS', context);
      if (fallbackSrc && isAuthenticTempleImage(fallbackSrc) && !isUrlKnownFailed(fallbackSrc) && fallbackSrc !== src) {
        setCurrentSrc(fallbackSrc);
        return;
      }
    } else if (currentSrc === fallbackSrc && fallbackSrc) {
      logMediaFailure(fallbackSrc, 'IMAGE', 'FALLBACK_FAILED', context);
    }

    // Safety fallback to sacred vector artwork
    setCurrentSrc(initialContextFallback);
    setLoaded(true);
  };

  const aspectClasses = {
    video: 'aspect-video',
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
    wide: 'aspect-[21/9]',
    auto: '',
  }[aspectRatio];

  return (
    <div className={`relative w-full overflow-hidden bg-stone-900 ${aspectClasses} ${className}`}>
      <img
        src={currentSrc}
        alt={alt}
        loading={restProps.loading || 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`block w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-85'
        }`}
        {...restProps}
      />
    </div>
  );
}
