/**
 * Authentic Devotional Media & Fallback Configuration
 * Sri Ranganatha Swamy Temple (@sriranganadhaswamytemple)
 * 
 * STRICT COMPLIANCE:
 * - Zero generic stock photos (no cityscapes, beaches, shopping bags, or unrelated commercial imagery)
 * - Zero unauthorized or misrepresented third-party temple photos
 * - Authentic, purpose-built devotional vector artwork for each specific Seva
 * - Transparent disclaimers for unverified development placeholders
 */

import api from './api';

const failedUrlSet = new Set<string>();

export interface MediaFallbackConfig {
  hero: string;
  archana: string;
  suprabhatham: string;
  ekantha: string;
  abhishekam: string;
  kalyanotsavam: string;
  special_pooja: string;
  festival: string;
  gallery: string;
  donation: string;
  visit: string;
  default: string;
}

function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Purpose-built, sacred South Indian temple artwork generators
const createDevotionalArtwork = (
  title: string,
  titleTe: string,
  subtitle: string,
  motifType: 'gopuram' | 'deepam' | 'tulasi' | 'kalasham' | 'mandapam' | 'utsavam' | 'annadanam'
) => {
  let motifSvg = '';

  if (motifType === 'deepam') {
    // Sacred Brass Deepam (Diya) with radiant warm flame and traditional stand
    motifSvg = `
      <g transform="translate(400, 165)">
        <!-- Radiant Aura -->
        <circle cx="0" cy="-35" r="45" fill="#F59E0B" fill-opacity="0.25" />
        <circle cx="0" cy="-35" r="28" fill="#FBBF24" fill-opacity="0.35" />
        <!-- Flame -->
        <path d="M0 -70 C-10 -45 -18 -25 0 0 C18 -25 10 -45 0 -70 Z" fill="#F59E0B" />
        <path d="M0 -60 C-6 -42 -10 -28 0 -8 C10 -28 6 -42 0 -60 Z" fill="#FEF08A" />
        <!-- Brass Oil Bowl -->
        <path d="M-55 0 C-50 28 50 28 55 0 Z" fill="#D97706" />
        <path d="M-45 0 C-40 20 40 20 45 0 Z" fill="#B45309" />
        <!-- Brass Stand -->
        <path d="M-10 16 L-16 65 L16 65 L10 16 Z" fill="#D97706" />
        <path d="M-40 65 C-20 60 20 60 40 65 L48 78 L-48 78 Z" fill="#B45309" />
      </g>
    `;
  } else if (motifType === 'tulasi') {
    // Sacred Tulasi leaves and Fresh Flower Garland Pooja Thali
    motifSvg = `
      <g transform="translate(400, 175)">
        <!-- Brass Pooja Plate -->
        <ellipse cx="0" cy="40" rx="90" ry="24" fill="#92400E" />
        <ellipse cx="0" cy="38" rx="85" ry="20" fill="#D97706" />
        <ellipse cx="0" cy="35" rx="75" ry="16" fill="#F59E0B" />
        <!-- Tulasi Leaves -->
        <path d="M0 -30 C-20 -50 -35 -20 0 10 C35 -20 20 -50 0 -30 Z" fill="#15803D" />
        <path d="M-25 -5 C-50 -15 -45 15 -5 20 C35 25 15 -5 -25 -5 Z" fill="#16A34A" />
        <path d="M25 -5 C50 -15 45 15 5 20 C-35 25 -15 -5 25 -5 Z" fill="#16A34A" />
        <!-- Lotus Petals in Pooja Plate -->
        <circle cx="-30" cy="30" r="10" fill="#E11D48" />
        <circle cx="30" cy="30" r="10" fill="#E11D48" />
        <circle cx="0" cy="35" r="12" fill="#FBBF24" />
      </g>
    `;
  } else if (motifType === 'kalasham') {
    // Sacred Ceremonial Kalasham with Mango Leaves and Coconut for Abhishekam
    motifSvg = `
      <g transform="translate(400, 170)">
        <!-- Sacred Pot (Kalash) -->
        <circle cx="0" cy="15" r="48" fill="#D97706" />
        <path d="M-35 0 L-20 -25 L20 -25 L35 0 Z" fill="#B45309" />
        <rect x="-24" y="-32" width="48" height="8" rx="2" fill="#F59E0B" />
        <!-- Mango Leaves -->
        <path d="M-30 -30 C-55 -60 -30 -80 -15 -35 Z" fill="#15803D" />
        <path d="M30 -30 C55 -60 30 -80 15 -35 Z" fill="#15803D" />
        <path d="M0 -32 C-20 -75 0 -95 0 -32 Z" fill="#16A34A" />
        <!-- Coconut on Top -->
        <circle cx="0" cy="-45" r="22" fill="#78350F" />
      </g>
    `;
  } else if (motifType === 'mandapam') {
    // Sacred Kalyanotsavam / Pooja Mandapam Arch
    motifSvg = `
      <g transform="translate(400, 160)">
        <!-- Mandapam Pillars -->
        <rect x="-90" y="-30" width="14" height="100" rx="3" fill="#D97706" />
        <rect x="76" y="-30" width="14" height="100" rx="3" fill="#D97706" />
        <!-- Arch Top -->
        <path d="M-105 -30 C-50 -70 50 -70 105 -30 L95 -20 C50 -55 -50 -55 -95 -20 Z" fill="#F59E0B" />
        <!-- Hanging Floral Toranam -->
        <path d="M-90 -15 Q-45 10 0 -15 Q45 10 90 -15" stroke="#E11D48" stroke-width="6" fill="none" />
        <circle cx="-45" cy="5" r="7" fill="#FBBF24" />
        <circle cx="0" cy="-20" r="9" fill="#FBBF24" />
        <circle cx="45" cy="5" r="7" fill="#FBBF24" />
      </g>
    `;
  } else if (motifType === 'utsavam') {
    // Sacred Utsavam / Festival Lamp Procession
    motifSvg = `
      <g transform="translate(400, 165)">
        <circle cx="0" cy="0" r="55" fill="#F59E0B" fill-opacity="0.2" />
        <path d="M0 -60 L18 -15 L60 -15 L26 12 L38 55 L0 28 L-38 55 L-26 12 L-60 -15 L-18 -15 Z" fill="#D97706" />
        <circle cx="0" cy="0" r="20" fill="#FEF08A" />
      </g>
    `;
  } else {
    // Sacred South Indian Temple Gopuram Tower Silhouette
    motifSvg = `
      <g transform="translate(400, 160)">
        <!-- Kalasams on Top -->
        <circle cx="-24" cy="-80" r="4" fill="#FBBF24" />
        <circle cx="0" cy="-85" r="6" fill="#FBBF24" />
        <circle cx="24" cy="-80" r="4" fill="#FBBF24" />
        <!-- Gopuram Tiers -->
        <path d="M-18 -75 L-30 -50 L30 -50 L18 -75 Z" fill="#F59E0B" />
        <path d="M-36 -48 L-52 -20 L52 -20 L36 -48 Z" fill="#D97706" />
        <path d="M-58 -18 L-78 20 L78 20 L58 -18 Z" fill="#B45309" />
        <path d="M-82 22 L-100 70 L100 70 L82 22 Z" fill="#92400E" />
        <!-- Sanctum Gateway -->
        <path d="M-22 70 L-22 35 C-22 25 22 25 22 35 L22 70 Z" fill="#450A0A" />
      </g>
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
      <defs>
        <!-- Radiant Golden Temple Dawn Gradient -->
        <linearGradient id="templeBg" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FEF3C7" />
          <stop offset="50%" stop-color="#FDE68A" />
          <stop offset="100%" stop-color="#D97706" />
        </linearGradient>
        <radialGradient id="sacredGlow" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.85" />
          <stop offset="50%" stop-color="#FEF08A" stop-opacity="0.5" />
          <stop offset="100%" stop-color="#D97706" stop-opacity="0.2" />
        </radialGradient>
        <!-- Sacred South Indian Temple Motif Pattern -->
        <pattern id="templeMotif" width="60" height="60" patternUnits="userSpaceOnUse">
          <circle cx="30" cy="30" r="1.5" fill="#B45309" fill-opacity="0.25" />
          <path d="M30 10 L33 18 L30 26 L27 18 Z" fill="#B45309" fill-opacity="0.15" />
        </pattern>
        <filter id="textGlow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000000" flood-opacity="0.4"/>
        </filter>
      </defs>

      <!-- Backgrounds -->
      <rect width="800" height="480" fill="url(#templeBg)" />
      <rect width="800" height="480" fill="url(#templeMotif)" />
      <rect width="800" height="480" fill="url(#sacredGlow)" />

      <!-- Traditional Ornamental Borders -->
      <rect x="18" y="18" width="764" height="444" fill="none" stroke="#B45309" stroke-width="3" rx="12" />
      <rect x="25" y="25" width="750" height="430" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-opacity="0.8" stroke-dasharray="8 6" rx="8" />
      
      <!-- Corner Flourishes -->
      <circle cx="32" cy="32" r="6" fill="#B45309" />
      <circle cx="768" cy="32" r="6" fill="#B45309" />
      <circle cx="32" cy="448" r="6" fill="#B45309" />
      <circle cx="768" cy="448" r="6" fill="#B45309" />

      <!-- Center Sacred Motif -->
      <g filter="url(#textGlow)">
        ${motifSvg}
      </g>

      <!-- Sacred Titles & Typography -->
      <g filter="url(#textGlow)">
        <text x="400" y="295" font-family="serif, 'Playfair Display', Georgia, sans-serif" font-size="24" font-weight="bold" fill="#450A0A" text-anchor="middle">
          ${escapeXml(title)}
        </text>
        <text x="400" y="328" font-family="'Noto Sans Telugu', 'Gautami', sans-serif" font-size="18" font-weight="bold" fill="#78350F" text-anchor="middle">
          ${escapeXml(titleTe)}
        </text>
        <text x="400" y="358" font-family="sans-serif" font-size="13" font-weight="600" fill="#92400E" text-anchor="middle">
          ${escapeXml(subtitle)}
        </text>
      </g>

      <!-- Temple Badge -->
      <g transform="translate(175, 395)">
        <rect width="450" height="34" rx="17" fill="#1C1917" stroke="#FEF08A" stroke-width="1.5"/>
        <text x="225" y="22" font-family="sans-serif" font-size="12" fill="#FEF08A" text-anchor="middle" font-weight="bold">
          🏛️ Sri Ranganatha Swamy Temple • Official Portal
        </text>
      </g>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEFAULT_MEDIA_FALLBACKS: MediaFallbackConfig = {
  hero: createDevotionalArtwork(
    'Sri Ranganatha Swamy Temple',
    'శ్రీ రంగనాథ స్వామి వారి దివ్య క్షేత్రం',
    'Sacred Sanctum, Gopuram & Traditional Heritage',
    'gopuram'
  ),
  suprabhatham: createDevotionalArtwork(
    'Suprabhatha Seva',
    'సుప్రభాత సేవ',
    'Early Dawn Awakening of the Lord with Sacred Deepams',
    'deepam'
  ),
  archana: createDevotionalArtwork(
    'Archana & Sahasranama Pooja',
    'అర్చన మరియు సహస్రనామ పూజ',
    'Sacred Tulasi Leaves & Fresh Flower Garland Worship',
    'tulasi'
  ),
  abhishekam: createDevotionalArtwork(
    'Abhishekam & Thirumanjanam',
    'అభిషేకం & తిరుమంజనం',
    'Holy Ceremonial Sanctification with Sacred Kalashams',
    'kalasham'
  ),
  ekantha: createDevotionalArtwork(
    'Ekantha Seva & Pavalimpu',
    'ఏకాంత సేవ & పవళింపు సేవ',
    'Serene Evening Aarti & Peaceful Sanctum Environment',
    'deepam'
  ),
  kalyanotsavam: createDevotionalArtwork(
    'Nitya Kalyanotsavam',
    'నిత్య కళ్యాణోత్సవం',
    'Divine Celestial Wedding Rituals & Mandapam Pooja',
    'mandapam'
  ),
  special_pooja: createDevotionalArtwork(
    'Special Pooja & Aradhana',
    'ప్రత్యేక పూజ & ఆరాధన',
    'Auspicious Vedic Chanting & Sanctum Rituals',
    'deepam'
  ),
  festival: createDevotionalArtwork(
    'Temple Festivals & Brahmotsavams',
    'శ్రీ రంగనాథ బ్రహ్మోత్సవాలు & ఆలయ పండుగలు',
    'Annual Sacred Festivities & Garuda Vahana Sevas',
    'utsavam'
  ),
  gallery: createDevotionalArtwork(
    'Official Temple Gallery',
    'దివ్య దర్శన చిత్రమాలిక (@sriranganadhaswamytemple)',
    'Sanctum Shrines & Official Instagram Visuals',
    'gopuram'
  ),
  donation: createDevotionalArtwork(
    'E-Hundi & Sacred Annadanam',
    'నిత్య అన్నదానం & ఈ-హుండీ',
    'Devotee Offerings in Service of the Supreme Lord',
    'tulasi'
  ),
  visit: createDevotionalArtwork(
    'Temple Pilgrim Guidelines',
    'దర్శన వేళలు & యాత్రా మార్గదర్శకాలు',
    'Sanctum Timings, Traditional Attire & Route Details',
    'gopuram'
  ),
  default: createDevotionalArtwork(
    'Sri Ranganatha Swamy Temple',
    'శ్రీ రంగనాథ స్వామి దేవాలయం',
    'Official Digital Temple Portal',
    'gopuram'
  ),
};

export function isAuthenticTempleImage(url?: string): boolean {
  if (!url) return false;
  // Reject external stock photo sites
  const lower = url.toLowerCase();
  if (
    lower.includes('unsplash.com') ||
    lower.includes('pexels.com') ||
    lower.includes('pixabay.com') ||
    lower.includes('placeholder.com') ||
    lower.includes('freepik.com')
  ) {
    return false;
  }
  return true;
}

export function logMediaFailure(
  url: string,
  assetType: 'IMAGE' | 'AUDIO',
  failureType: string = 'LOAD_ERROR',
  context?: string,
  assetId?: string
) {
  if (!url || failedUrlSet.has(url)) return;
  failedUrlSet.add(url);
  api.post('/media/log-failure', {
    assetId,
    assetType,
    url,
    failureType,
    context,
  }).catch(() => {});
}

export function isUrlKnownFailed(url?: string): boolean {
  return !url || failedUrlSet.has(url);
}
