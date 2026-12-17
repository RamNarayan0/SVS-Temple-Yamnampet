import React from 'react';
import SafeImage from './SafeImage';
import { MediaFallbackConfig } from '../../lib/mediaConfig';

interface SevaImageProps {
  src?: string;
  fallbackSrc?: string;
  sevaName: string;
  slug?: string;
  className?: string;
  aspectRatio?: 'video' | 'square' | 'portrait' | 'auto';
  isOfficial?: boolean;
}

export default function SevaImage({
  src,
  fallbackSrc,
  sevaName,
  slug = '',
  className = '',
  aspectRatio = 'video',
  isOfficial = false,
}: SevaImageProps) {
  // Infer context from slug or seva name
  let contextKey: keyof MediaFallbackConfig = 'default';
  const lower = (slug + ' ' + sevaName).toLowerCase();
  
  if (lower.includes('archana') || lower.includes('sahasranama') || lower.includes('kumkuma')) {
    contextKey = 'archana';
  } else if (lower.includes('suprabhath') || lower.includes('dawn') || lower.includes('morning')) {
    contextKey = 'suprabhatham';
  } else if (lower.includes('ekantha') || lower.includes('pavalimpu') || lower.includes('night') || lower.includes('aarti')) {
    contextKey = 'ekantha';
  } else if (lower.includes('abhisheka') || lower.includes('thirumanjanam') || lower.includes('snana')) {
    contextKey = 'abhishekam';
  } else if (lower.includes('kalyan') || lower.includes('wedding') || lower.includes('utsavam')) {
    contextKey = 'kalyanotsavam';
  }

  return (
    <SafeImage
      src={src}
      fallbackSrc={fallbackSrc}
      context={contextKey}
      alt={`${sevaName} - Sri Ranganatha Swamy Temple`}
      aspectRatio={aspectRatio}
      className={className}
      isOfficial={isOfficial}
      showPendingBadge={false}
    />
  );
}
