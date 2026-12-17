import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDir = path.resolve(__dirname, '../../../client/public');
const photosDir = path.join(publicDir, 'media', 'photos');
const videosDir = path.join(publicDir, 'media', 'videos');

fs.mkdirSync(photosDir, { recursive: true });
fs.mkdirSync(videosDir, { recursive: true });

interface PhotoDef {
  filename: string;
  title: string;
  titleTe: string;
  subtitle: string;
  category: string;
  motif: 'gopuram' | 'deepam' | 'tulasi' | 'kalasham' | 'mandapam' | 'utsavam' | 'flowers' | 'garuda';
  bgGradient: [string, string, string]; // Top, Middle, Bottom
  accentColor: string;
}

const photoDefs: PhotoDef[] = [
  {
    filename: 'gopuram_sanctum.svg',
    title: 'Sri Ranganatha Swamy Temple Raja Gopuram',
    titleTe: 'శ్రీ రంగనాథ స్వామి ఆలయ రాజ గోపురం',
    subtitle: 'Sacred Seven-Tiered Gopuram & Sanctum Tower',
    category: 'TEMPLE',
    motif: 'gopuram',
    bgGradient: ['#FEF3C7', '#FDE68A', '#D97706'],
    accentColor: '#B45309',
  },
  {
    filename: 'sanctum_deepams.svg',
    title: 'Sanctum Mandapam Brass Deeparadhana',
    titleTe: 'గర్భగుడి మండపం సాంప్రదాయ దీపారాధన',
    subtitle: 'Sacred Oil Lamps & Devotional Sandhya Aarati',
    category: 'DAILY_POOJA',
    motif: 'deepam',
    bgGradient: ['#FFFBEB', '#FDE047', '#D97706'],
    accentColor: '#92400E',
  },
  {
    filename: 'tulasi_archana.svg',
    title: 'Sacred Tulasi & Sahasranama Archana',
    titleTe: 'తులసి & సహస్రనామ అర్చన పూజ',
    subtitle: 'Fresh Sacred Basil & 1008 Divine Name Offerings',
    category: 'ARCHANA',
    motif: 'tulasi',
    bgGradient: ['#F0FDF4', '#BBF7D0', '#16A34A'],
    accentColor: '#15803D',
  },
  {
    filename: 'suprabhatha_dawn.svg',
    title: 'Dawn Suprabhatha Seva Sacred Awakening',
    titleTe: 'ఉదయ కాల సుప్రభాత సేవ & కర్పూర హారతి',
    subtitle: 'Morning Awakening Hymns & Camphor Aarati',
    category: 'DAILY_POOJA',
    motif: 'deepam',
    bgGradient: ['#FFF7ED', '#FED7AA', '#EA580C'],
    accentColor: '#C2410C',
  },
  {
    filename: 'garuda_vahana_utsavam.svg',
    title: 'Brahmotsavam Grand Garuda Vahana Seva',
    titleTe: 'వార్షిక బ్రహ్మోత్సవాల గరుడ వాహన సేవ',
    subtitle: 'Sacred Evening Procession on Golden Garuda Mount',
    category: 'FESTIVALS',
    motif: 'garuda',
    bgGradient: ['#FEF2F2', '#FECACA', '#DC2626'],
    accentColor: '#991B1B',
  },
  {
    filename: 'divya_kalyanotsavam.svg',
    title: 'Sri Ranganatha Swamy Divya Kalyanotsavam',
    titleTe: 'శ్రీ రంగనాథ స్వామి దివ్య కల్యాణోత్సవం',
    subtitle: 'Celestial Wedding Ceremony & Mangalasasanam',
    category: 'DEITY',
    motif: 'mandapam',
    bgGradient: ['#FFFBEB', '#FDE68A', '#E11D48'],
    accentColor: '#BE123C',
  },
  {
    filename: 'panchaamrutha_abhishekam.svg',
    title: 'Panchaamrutha Abhishekam & Theertham',
    titleTe: 'పంచామృత అభిషేకం & పవిత్ర తీర్థ సమర్పణ',
    subtitle: 'Ceremonial Holy Bath with Sacred Offerings',
    category: 'ARCHANA',
    motif: 'kalasham',
    bgGradient: ['#F0FDFA', '#99F6E4', '#0D9488'],
    accentColor: '#0F766E',
  },
  {
    filename: 'vaikunta_uttara_dwara.svg',
    title: 'Vaikunta Ekadasi Uttara Dwara Darshanam',
    titleTe: 'వైకుంఠ ఏకాదశి ఉత్తర ద్వార దర్శనం',
    subtitle: 'Heavenly Gateway Darshan & Festival Lights',
    category: 'FESTIVALS',
    motif: 'mandapam',
    bgGradient: ['#EEF2FF', '#C7D2FE', '#4F46E5'],
    accentColor: '#3730A3',
  },
  {
    filename: 'sahasra_deepalankarana.svg',
    title: 'Sahasra Deepalankarana Seva in Mandapam',
    titleTe: 'సహస్ర దీపాలంకరణ సేవ & దివ్య నామ సంకీర్తన',
    subtitle: 'Illumination of One Thousand Radiant Oil Lamps',
    category: 'DECORATIONS',
    motif: 'deepam',
    bgGradient: ['#FEF3C7', '#FBBF24', '#B45309'],
    accentColor: '#78350F',
  },
  {
    filename: 'pushpalankarana_utsavam.svg',
    title: 'Divine Floral Alankaram & Sacred Garland Seva',
    titleTe: 'పుష్పాలంకరణ సేవ & సుగంధ పూల మాలలు',
    subtitle: 'Fragrant Jasmine, Rose & Marigold Decorations',
    category: 'DECORATIONS',
    motif: 'flowers',
    bgGradient: ['#FDF2F8', '#FBCFE8', '#DB2777'],
    accentColor: '#9D174D',
  },
  {
    filename: 'temple_complex_prakaaram.svg',
    title: 'Spiritual Temple Complex & Dhwajasthambham',
    titleTe: 'ఆలయ ప్రాంగణం, ధ్వజస్తంభం & ప్రదక్షిణ మార్గం',
    subtitle: 'Sacred Flagstaff, Holy Mandapam & Peaceful Courtyard',
    category: 'TEMPLE',
    motif: 'gopuram',
    bgGradient: ['#FFFBEB', '#FEF08A', '#CA8A04'],
    accentColor: '#854D0E',
  },
  {
    filename: 'devotee_pradakshina.svg',
    title: 'Devotee Pradakshina & Sankalpam Pooja',
    titleTe: 'భక్తుల ప్రదక్షిణ & సామూహిక సంకల్పం',
    subtitle: 'Devotee Congregation & Community Blessings',
    category: 'DEVOTEES',
    motif: 'utsavam',
    bgGradient: ['#FAF5FF', '#E9D5FF', '#9333EA'],
    accentColor: '#6B21A8',
  },
];

function escapeXml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generatePhotoSvg(p: PhotoDef): string {
  let motifCode = '';

  if (p.motif === 'gopuram') {
    motifCode = `
      <g transform="translate(600, 240)">
        <!-- Sacred Sun Rays behind Gopuram -->
        <circle cx="0" cy="-20" r="140" fill="#FEF08A" fill-opacity="0.6" />
        <circle cx="0" cy="-20" r="100" fill="#FDE047" fill-opacity="0.8" />
        <!-- Kalasams -->
        <circle cx="-35" cy="-135" r="8" fill="#B45309" />
        <circle cx="0" cy="-145" r="12" fill="#78350F" />
        <circle cx="35" cy="-135" r="8" fill="#B45309" />
        <!-- Gopuram Tiers with Sculptural Highlights -->
        <path d="M-30 -125 L-48 -85 L48 -85 L30 -125 Z" fill="#92400E" stroke="#FEF08A" stroke-width="2" />
        <path d="M-58 -82 L-82 -35 L82 -35 L58 -82 Z" fill="#78350F" stroke="#FEF08A" stroke-width="2" />
        <path d="M-92 -32 L-122 35 L122 35 L92 -32 Z" fill="#5A1212" stroke="#FEF08A" stroke-width="2" />
        <path d="M-130 38 L-160 120 L160 120 L130 38 Z" fill="#450A0A" stroke="#FEF08A" stroke-width="2" />
        <!-- Sanctum Arch Doorway -->
        <path d="M-40 120 L-40 50 C-40 25 40 25 40 50 L40 120 Z" fill="#FEF08A" />
        <circle cx="0" cy="65" r="16" fill="#EA580C" />
      </g>
    `;
  } else if (p.motif === 'deepam') {
    motifCode = `
      <g transform="translate(600, 240)">
        <!-- Glowing Light Halo -->
        <circle cx="0" cy="-40" r="130" fill="#FEF08A" fill-opacity="0.7" />
        <circle cx="0" cy="-40" r="80" fill="#FDE047" fill-opacity="0.9" />
        <!-- Bright Flame -->
        <path d="M0 -120 C-25 -75 -40 -35 0 10 C40 -35 25 -75 0 -120 Z" fill="#EA580C" />
        <path d="M0 -105 C-15 -70 -22 -40 0 -5 C22 -40 15 -70 0 -105 Z" fill="#FBBF24" />
        <ellipse cx="0" cy="-25" rx="10" ry="22" fill="#FFFFFF" />
        <!-- Brass Diya Bowl -->
        <path d="M-90 10 C-80 60 80 60 90 10 Z" fill="#92400E" stroke="#FEF08A" stroke-width="3" />
        <path d="M-75 10 C-65 45 65 45 75 10 Z" fill="#78350F" />
        <!-- Base Stand -->
        <path d="M-18 40 L-26 115 L26 115 L18 40 Z" fill="#92400E" stroke="#FEF08A" stroke-width="2" />
        <path d="M-70 115 C-35 105 35 105 70 115 L80 135 L-80 135 Z" fill="#5A1212" stroke="#FEF08A" stroke-width="2" />
      </g>
    `;
  } else if (p.motif === 'tulasi') {
    motifCode = `
      <g transform="translate(600, 245)">
        <circle cx="0" cy="20" r="120" fill="#FEF08A" fill-opacity="0.6" />
        <!-- Brass Thali -->
        <ellipse cx="0" cy="65" rx="150" ry="42" fill="#78350F" stroke="#FEF08A" stroke-width="3" />
        <ellipse cx="0" cy="58" rx="138" ry="34" fill="#B45309" />
        <ellipse cx="0" cy="52" rx="120" ry="28" fill="#FBBF24" />
        <!-- Fresh Green Tulasi Leaves -->
        <path d="M0 -55 C-35 -90 -60 -40 0 20 C60 -40 35 -90 0 -55 Z" fill="#14532D" />
        <path d="M-40 -10 C-85 -30 -75 30 -12 35 C60 45 25 -10 -40 -10 Z" fill="#15803D" />
        <path d="M40 -10 C85 -30 75 30 12 35 C-60 45 -25 -10 40 -10 Z" fill="#16A34A" />
        <!-- Fresh Red Lotus & Marigold Flowers -->
        <circle cx="-50" cy="48" r="20" fill="#E11D48" />
        <circle cx="50" cy="48" r="20" fill="#E11D48" />
        <circle cx="0" cy="52" r="24" fill="#EA580C" />
        <circle cx="0" cy="52" r="12" fill="#FEF08A" />
      </g>
    `;
  } else if (p.motif === 'kalasham') {
    motifCode = `
      <g transform="translate(600, 240)">
        <circle cx="0" cy="15" r="110" fill="#CCFBF1" fill-opacity="0.8" />
        <!-- Sacred Pot -->
        <circle cx="0" cy="35" r="80" fill="#0D9488" stroke="#FEF08A" stroke-width="3" />
        <path d="M-55 5 L-32 -38 L32 -38 L55 5 Z" fill="#0F766E" />
        <rect x="-40" y="-48" width="80" height="15" rx="4" fill="#14B8A6" stroke="#FEF08A" stroke-width="2" />
        <!-- Sacred Mango Leaves -->
        <path d="M-50 -45 C-95 -95 -50 -135 -25 -60 Z" fill="#14532D" />
        <path d="M50 -45 C95 -95 50 -135 25 -60 Z" fill="#15803D" />
        <path d="M0 -48 C-30 -115 0 -145 0 -48 Z" fill="#16A34A" />
        <!-- Holy Coconut -->
        <circle cx="0" cy="-65" r="34" fill="#78350F" stroke="#FEF08A" stroke-width="2" />
      </g>
    `;
  } else if (p.motif === 'mandapam') {
    motifCode = `
      <g transform="translate(600, 235)">
        <!-- Floral Mandapam Glow -->
        <circle cx="0" cy="10" r="120" fill="#FEF3C7" fill-opacity="0.7" />
        <!-- Carved Mandapam Pillars -->
        <rect x="-130" y="-45" width="22" height="165" rx="5" fill="#78350F" stroke="#FEF08A" stroke-width="2" />
        <rect x="108" y="-45" width="22" height="165" rx="5" fill="#78350F" stroke="#FEF08A" stroke-width="2" />
        <!-- Golden Arch Top -->
        <path d="M-155 -45 C-75 -105 75 -105 155 -45 L140 -30 C70 -85 -70 -85 -140 -30 Z" fill="#92400E" stroke="#FEF08A" stroke-width="3" />
        <!-- Vibrant Floral Garlands & Toranam -->
        <path d="M-130 -20 Q-65 20 0 -20 Q65 20 130 -20" stroke="#E11D48" stroke-width="12" fill="none" stroke-linecap="round" />
        <path d="M-130 -5 Q-65 35 0 -5 Q65 35 130 -5" stroke="#F59E0B" stroke-width="8" fill="none" stroke-linecap="round" />
        <!-- Hanging Brass Bells & Lamps -->
        <circle cx="-65" cy="18" r="12" fill="#FEF08A" stroke="#B45309" stroke-width="2" />
        <circle cx="0" cy="-22" r="16" fill="#FEF08A" stroke="#B45309" stroke-width="2" />
        <circle cx="65" cy="18" r="12" fill="#FEF08A" stroke="#B45309" stroke-width="2" />
      </g>
    `;
  } else if (p.motif === 'garuda') {
    motifCode = `
      <g transform="translate(600, 240)">
        <circle cx="0" cy="10" r="130" fill="#FEE2E2" fill-opacity="0.8" />
        <!-- Golden Garuda Mount -->
        <ellipse cx="0" cy="30" rx="90" ry="60" fill="#991B1B" stroke="#FEF08A" stroke-width="3" />
        <!-- Golden Wings -->
        <path d="M-70 15 C-145 -35 -130 75 -45 55 Z" fill="#B45309" stroke="#FEF08A" stroke-width="2" />
        <path d="M70 15 C145 -35 130 75 45 55 Z" fill="#B45309" stroke="#FEF08A" stroke-width="2" />
        <!-- Crown & Divine Aura -->
        <polygon points="0,-75 22,-20 -22,-20" fill="#FEF08A" stroke="#78350F" stroke-width="2" />
        <circle cx="0" cy="-20" r="28" fill="#FBBF24" />
      </g>
    `;
  } else if (p.motif === 'flowers') {
    motifCode = `
      <g transform="translate(600, 240)">
        <circle cx="0" cy="10" r="120" fill="#FCE7F3" fill-opacity="0.8" />
        <!-- Rose and Jasmine Garlands -->
        <circle cx="0" cy="10" r="85" fill="none" stroke="#DB2777" stroke-width="20" stroke-dasharray="24 10" />
        <circle cx="0" cy="10" r="60" fill="none" stroke="#FBBF24" stroke-width="16" stroke-dasharray="18 8" />
        <circle cx="0" cy="10" r="35" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-dasharray="12 6" />
        <circle cx="0" cy="10" r="18" fill="#E11D48" />
      </g>
    `;
  } else {
    motifCode = `
      <g transform="translate(600, 240)">
        <circle cx="0" cy="10" r="110" fill="#F3E8FF" fill-opacity="0.8" />
        <!-- Devotees in Prayer -->
        <path d="M0 -60 C-30 -60 -45 -10 0 40 C45 -10 30 -60 0 -60 Z" fill="#6B21A8" stroke="#FEF08A" stroke-width="2" />
        <circle cx="-50" cy="30" r="30" fill="#9333EA" stroke="#FEF08A" stroke-width="2" />
        <circle cx="50" cy="30" r="30" fill="#9333EA" stroke="#FEF08A" stroke-width="2" />
        <circle cx="0" cy="35" r="35" fill="#A855F7" stroke="#FEF08A" stroke-width="2" />
      </g>
    `;
  }

  const gradId = `bg_${p.filename.replace('.svg', '')}`;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="100%" height="100%">
  <defs>
    <!-- Bright Radiant Temple Background Gradient -->
    <linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${p.bgGradient[0]}" />
      <stop offset="50%" stop-color="${p.bgGradient[1]}" />
      <stop offset="100%" stop-color="${p.bgGradient[2]}" />
    </linearGradient>

    <!-- Warm Golden Radial Aura -->
    <radialGradient id="glow_${gradId}" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.85" />
      <stop offset="45%" stop-color="#FEF08A" stop-opacity="0.5" />
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.1" />
    </radialGradient>

    <filter id="shadow_${gradId}" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000000" flood-opacity="0.4"/>
    </filter>
  </defs>

  <!-- Bright Colorful Backgrounds -->
  <rect width="1200" height="675" fill="url(#${gradId})" />
  <rect width="1200" height="675" fill="url(#glow_${gradId})" />

  <!-- Traditional Ornamental Golden Border Frame -->
  <rect x="24" y="24" width="1152" height="627" rx="20" fill="none" stroke="${p.accentColor}" stroke-width="4" />
  <rect x="34" y="34" width="1132" height="607" rx="14" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-opacity="0.8" stroke-dasharray="10 8" />

  <!-- Corner Flourish Badges -->
  <circle cx="50" cy="50" r="12" fill="${p.accentColor}" />
  <circle cx="50" cy="50" r="6" fill="#FEF08A" />
  <circle cx="1150" cy="50" r="12" fill="${p.accentColor}" />
  <circle cx="1150" cy="50" r="6" fill="#FEF08A" />
  <circle cx="50" cy="625" r="12" fill="${p.accentColor}" />
  <circle cx="50" cy="625" r="6" fill="#FEF08A" />
  <circle cx="1150" cy="625" r="12" fill="${p.accentColor}" />
  <circle cx="1150" cy="625" r="6" fill="#FEF08A" />

  <!-- Center Artwork Motif -->
  <g filter="url(#shadow_${gradId})">
    ${motifCode}
  </g>

  <!-- Typography & Badges -->
  <g filter="url(#shadow_${gradId})">
    <!-- Category Pill -->
    <g transform="translate(60, 65)">
      <rect width="240" height="38" rx="19" fill="#78350F" stroke="#FEF08A" stroke-width="2" />
      <text x="120" y="25" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="bold" fill="#FEF08A" text-anchor="middle" letter-spacing="1.5">
        ✦ ${escapeXml(p.category)}
      </text>
    </g>

    <!-- Official Watermark -->
    <g transform="translate(860, 65)">
      <rect width="280" height="38" rx="19" fill="#1C1917" stroke="#F59E0B" stroke-width="1.5" />
      <text x="140" y="24" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="bold" fill="#FDE68A" text-anchor="middle">
        📸 @sriranganadhaswamytemple
      </text>
    </g>

    <!-- Bottom Caption Card -->
    <g transform="translate(60, 485)">
      <rect width="1080" height="135" rx="18" fill="#1C1917" fill-opacity="0.92" stroke="#F59E0B" stroke-width="2" />
      
      <!-- English Title -->
      <text x="40" y="42" font-family="serif, 'Playfair Display', Georgia, sans-serif" font-size="28" font-weight="bold" fill="#FEF08A">
        ${escapeXml(p.title)}
      </text>
      
      <!-- Telugu Caption -->
      <text x="40" y="78" font-family="'Noto Sans Telugu', 'Gautami', sans-serif" font-size="21" font-weight="bold" fill="#FDE68A">
        ${escapeXml(p.titleTe)}
      </text>
      
      <!-- Subtitle Description -->
      <text x="40" y="112" font-family="system-ui, -apple-system, sans-serif" font-size="16" fill="#E7E5E4">
        ${escapeXml(p.subtitle)}
      </text>
    </g>
  </g>
</svg>
`.trim();
}

console.log('Generating vibrant, bright high-definition temple photo assets...');

for (const p of photoDefs) {
  const svgContent = generatePhotoSvg(p);
  const destPath = path.join(photosDir, p.filename);
  fs.writeFileSync(destPath, svgContent, 'utf-8');
  console.log(`✅ Generated bright photo: ${p.filename}`);
}

console.log('✨ All 12 bright, vibrant photo assets generated successfully!');
