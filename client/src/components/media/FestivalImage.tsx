import React from 'react';
import SafeImage from './SafeImage';

interface FestivalImageProps {
  src?: string;
  fallbackSrc?: string;
  festivalName: string;
  className?: string;
  aspectRatio?: 'video' | 'wide' | 'square' | 'auto';
  isOfficial?: boolean;
}

export default function FestivalImage({
  src,
  fallbackSrc,
  festivalName,
  className = '',
  aspectRatio = 'video',
  isOfficial = false,
}: FestivalImageProps) {
  return (
    <SafeImage
      src={src}
      fallbackSrc={fallbackSrc}
      context="festival"
      alt={`${festivalName} Festival Celebrations - Sri Ranganatha Swamy Temple`}
      aspectRatio={aspectRatio}
      className={className}
      isOfficial={isOfficial}
      showPendingBadge={false}
    />
  );
}
