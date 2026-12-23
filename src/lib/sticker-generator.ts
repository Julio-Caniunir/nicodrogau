import {
  buildMotoStickerSvg,
  selectMotoTraits,
  type MotoTraits,
} from '@/lib/moto-sticker-art';

export interface StickerRarity {
  id: string;
  label: string;
  editionName: string;
  chanceLabel: string;
  bgStart: string;
  bgEnd: string;
  accent: string;
  accentSoft: string;
  border: string;
  textAccent: string;
}

export interface StickerPattern {
  id: string;
  label: string;
}

export interface StickerEmblem {
  id: string;
  label: string;
  paths: string[];
}

export interface DigitalStickerSpec {
  raffleId: string;
  raffleTitle: string;
  raffleSlug: string;
  ticketNumber: string;
  orderCode: string;
  serialCode: string;
  rarity: StickerRarity;
  pattern: StickerPattern;
  emblem: StickerEmblem;
  moto: MotoTraits;
  identiconMatrix: boolean[][]; // 6x6 simétrica (262,144+ variantes de matriz)
  accentRotationDeg: number;
}

const RARITIES: StickerRarity[] = [
  {
    id: 'common',
    label: 'COMÚN',
    editionName: 'Asfalto Nocturno',
    chanceLabel: '28%',
    bgStart: '#0B0E16',
    bgEnd: '#171C2B',
    accent: '#FF5A1F',
    accentSoft: 'rgba(255, 90, 31, 0.16)',
    border: '#334155',
    textAccent: '#FF8A5C',
  },
  {
    id: 'uncommon',
    label: 'POCO COMÚN',
    editionName: 'Ignición Do Grau',
    chanceLabel: '20%',
    bgStart: '#190A0D',
    bgEnd: '#2A1015',
    accent: '#FB7185',
    accentSoft: 'rgba(251, 113, 133, 0.18)',
    border: '#F43F5E',
    textAccent: '#FDA4AF',
  },
  {
    id: 'copper',
    label: 'BRONCE',
    editionName: 'Bronce Forjado',
    chanceLabel: '12%',
    bgStart: '#1B1109',
    bgEnd: '#2E1D0F',
    accent: '#D97706',
    accentSoft: 'rgba(217, 119, 6, 0.2)',
    border: '#F59E0B',
    textAccent: '#FBBF24',
  },
  {
    id: 'rare',
    label: 'RARO',
    editionName: 'Neón Esmeralda',
    chanceLabel: '10%',
    bgStart: '#071713',
    bgEnd: '#0D2922',
    accent: '#10B981',
    accentSoft: 'rgba(16, 185, 129, 0.18)',
    border: '#34D399',
    textAccent: '#6EE7B7',
  },
  {
    id: 'silver-ice',
    label: 'PLATA ÁRTICA',
    editionName: 'Escarcha Cromada',
    chanceLabel: '7.5%',
    bgStart: '#0F172A',
    bgEnd: '#1E293B',
    accent: '#CBD5E1',
    accentSoft: 'rgba(203, 213, 225, 0.2)',
    border: '#E2E8F0',
    textAccent: '#F1F5F9',
  },
  {
    id: 'super-rare',
    label: 'SÚPER RARO',
    editionName: 'Cian Supersónico',
    chanceLabel: '6%',
    bgStart: '#061821',
    bgEnd: '#0B2D3D',
    accent: '#06B6D4',
    accentSoft: 'rgba(6, 182, 212, 0.2)',
    border: '#22D3EE',
    textAccent: '#67E8F9',
  },
  {
    id: 'ultra-rare',
    label: 'ULTRA RARO',
    editionName: 'Magenta Overdrive',
    chanceLabel: '4.5%',
    bgStart: '#1D0819',
    bgEnd: '#350E2D',
    accent: '#EC4899',
    accentSoft: 'rgba(236, 72, 153, 0.22)',
    border: '#F472B6',
    textAccent: '#F9A8D4',
  },
  {
    id: 'toxic-volt',
    label: 'VOLTIO',
    editionName: 'Ácido Eléctrico',
    chanceLabel: '3.5%',
    bgStart: '#0D1906',
    bgEnd: '#1A2E09',
    accent: '#84CC16',
    accentSoft: 'rgba(132, 204, 22, 0.22)',
    border: '#A3E635',
    textAccent: '#BEF264',
  },
  {
    id: 'epic',
    label: 'ÉPICO',
    editionName: 'Cromo Eléctrico',
    chanceLabel: '2.8%',
    bgStart: '#091326',
    bgEnd: '#122244',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.2)',
    border: '#60A5FA',
    textAccent: '#7DD3FC',
  },
  {
    id: 'crimson-blaze',
    label: 'INFERNO',
    editionName: 'Llama Carmesí',
    chanceLabel: '2%',
    bgStart: '#220606',
    bgEnd: '#3F0C0C',
    accent: '#EF4444',
    accentSoft: 'rgba(239, 68, 68, 0.24)',
    border: '#F87171',
    textAccent: '#FCA5A5',
  },
  {
    id: 'vmax',
    label: 'TITÁN VMAX',
    editionName: 'Titanio Stunt',
    chanceLabel: '1.4%',
    bgStart: '#101228',
    bgEnd: '#1F1B4A',
    accent: '#818CF8',
    accentSoft: 'rgba(129, 140, 248, 0.22)',
    border: '#A5B4FC',
    textAccent: '#C7D2FE',
  },
  {
    id: 'mythic',
    label: 'MÍTICO',
    editionName: 'Plasma Sunset',
    chanceLabel: '1%',
    bgStart: '#1B0B26',
    bgEnd: '#33113E',
    accent: '#E879F9',
    accentSoft: 'rgba(232, 121, 249, 0.22)',
    border: '#D946EF',
    textAccent: '#F0ABFC',
  },
  {
    id: 'cosmic-void',
    label: 'VACÍO CÓSMICO',
    editionName: 'Galaxia Abisal',
    chanceLabel: '0.6%',
    bgStart: '#060514',
    bgEnd: '#1A0B3B',
    accent: '#A855F7',
    accentSoft: 'rgba(168, 85, 247, 0.25)',
    border: '#C084FC',
    textAccent: '#E9D5FF',
  },
  {
    id: 'legendary',
    label: 'LEGENDARIO',
    editionName: 'Oro Puro Do Grau',
    chanceLabel: '0.4%',
    bgStart: '#1E1505',
    bgEnd: '#3B2809',
    accent: '#FBBF24',
    accentSoft: 'rgba(251, 191, 36, 0.24)',
    border: '#FDE047',
    textAccent: '#FDE68A',
  },
  {
    id: 'dograu-god',
    label: 'DO GRAU 1/500',
    editionName: 'Obsidiana Carmesí',
    chanceLabel: '0.2%',
    bgStart: '#050507',
    bgEnd: '#26060E',
    accent: '#FF2E54',
    accentSoft: 'rgba(255, 46, 84, 0.25)',
    border: '#FDE047',
    textAccent: '#FDE047',
  },
  {
    id: 'founder-myth',
    label: 'RELIQUIA 1/1000',
    editionName: 'Diamante Solar',
    chanceLabel: '0.1%',
    bgStart: '#0B111E',
    bgEnd: '#232F46',
    accent: '#E0F2FE',
    accentSoft: 'rgba(224, 242, 254, 0.26)',
    border: '#FFFFFF',
    textAccent: '#FFFFFF',
  },
];

const PATTERNS: StickerPattern[] = [
  { id: 'grid', label: 'Pista Urbana' },
  { id: 'stripes', label: 'Franjas Speed' },
  { id: 'hex', label: 'Fibra Carbono' },
  { id: 'checker', label: 'Bandera Racing' },
  { id: 'radar', label: 'Radar Nocturno' },
  { id: 'circuit', label: 'Trazo Técnico' },
  { id: 'diamond', label: 'Malla Titanio' },
  { id: 'waves', label: 'Onda Do Grau' },
];

// Emblemas vectoriales (viewBox 0 0 120 120)
const EMBLEMS: StickerEmblem[] = [
  {
    id: 'wheelie',
    label: 'Wheelie Stunt',
    paths: [
      'M24 88a14 14 0 1 0 28 0a14 14 0 1 0 -28 0',
      'M74 52a12 12 0 1 0 24 0a12 12 0 1 0 -24 0',
      'M38 88l24-30l18 2l10-16',
      'M48 64l18-16l16 8',
      'M58 46l-10-12l12-4',
    ],
  },
  {
    id: 'flame',
    label: 'Llama Do Grau',
    paths: [
      'M62 16c4 18-12 24-12 40c0 9 7 16 14 16c9 0 14-8 12-18c10 7 16 18 16 30c0 18-14 30-32 30c-19 0-32-13-32-32c0-20 14-34 34-66z',
      'M60 72c-7 0-12 6-12 13c0 7 5 12 12 12c7 0 12-5 12-12c0-6-4-11-12-13z',
    ],
  },
  {
    id: 'helmet',
    label: 'Casco Integral',
    paths: [
      'M26 68c0-22 16-38 36-38c20 0 34 14 34 34l-4 18H36l-10-14z',
      'M54 50h36l-4 14H52l2-14z',
      'M34 82h56v8H34z',
    ],
  },
  {
    id: 'bolt',
    label: 'Rayo Nitro',
    paths: ['M68 14L28 66h28l-6 40l42-54H64l4-38z'],
  },
  {
    id: 'crown',
    label: 'Corona Real',
    paths: [
      'M20 84L16 38l24 20l20-30l20 30l24-20l-4 46H20z',
      'M22 92h76v8H22z',
    ],
  },
  {
    id: 'shield',
    label: 'Escudo Blindado',
    paths: [
      'M60 16l36 14v28c0 24-16 40-36 48c-20-8-36-24-36-48V30l36-14z',
      'M44 60l11 11l22-22',
    ],
  },
  {
    id: 'trophy',
    label: 'Trofeo Campeón',
    paths: [
      'M36 24h48v26c0 14-10 26-24 26s-24-12-24-26V24z',
      'M36 32H22c0 14 6 22 14 24',
      'M84 32h14c0 14-6 22-14 24',
      'M60 76v16M42 96h36',
    ],
  },
  {
    id: 'speed',
    label: 'Tacómetro Máximo',
    paths: [
      'M22 78a40 40 0 1 1 76 0',
      'M60 68l22-22',
      'M54 68a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',
      'M32 76h56',
    ],
  },
  {
    id: 'star',
    label: 'Estrella Stunt',
    paths: [
      'M60 16l13 27l30 4l-22 21l5 30l-26-14l-26 14l5-30L17 47l30-4l13-27z',
    ],
  },
  {
    id: 'piston',
    label: 'Pistón Racing',
    paths: [
      'M34 22h52v36H34z',
      'M34 34h52M34 44h52',
      'M54 58v26h12V58',
      'M48 92a12 12 0 1 0 24 0a12 12 0 1 0 -24 0',
    ],
  },
];

function fnv1a32(input: string, seedOffset: number): number {
  let hash = (0x811c9dc5 ^ seedOffset) >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

function pickRarity(roll10000: number): StickerRarity {
  if (roll10000 < 10) return RARITIES[15]; // RELIQUIA 1/1000 (0.1%)
  if (roll10000 < 30) return RARITIES[14]; // DO GRAU 1/500 (0.2%)
  if (roll10000 < 70) return RARITIES[13]; // LEGENDARIO (0.4%)
  if (roll10000 < 130) return RARITIES[12]; // VACIO COSMICO (0.6%)
  if (roll10000 < 230) return RARITIES[11]; // MITICO (1.0%)
  if (roll10000 < 370) return RARITIES[10]; // TITAN VMAX (1.4%)
  if (roll10000 < 570) return RARITIES[9]; // INFERNO (2.0%)
  if (roll10000 < 850) return RARITIES[8]; // EPICO (2.8%)
  if (roll10000 < 1200) return RARITIES[7]; // VOLTIO (3.5%)
  if (roll10000 < 1650) return RARITIES[6]; // ULTRA RARO (4.5%)
  if (roll10000 < 2250) return RARITIES[5]; // SUPER RARO (6.0%)
  if (roll10000 < 3000) return RARITIES[4]; // PLATA ARTICA (7.5%)
  if (roll10000 < 4000) return RARITIES[3]; // RARO (10.0%)
  if (roll10000 < 5200) return RARITIES[2]; // BRONCE (12.0%)
  if (roll10000 < 7200) return RARITIES[1]; // POCO COMUN (20.0%)
  return RARITIES[0]; // COMUN (28.0%)
}

export function generateDigitalSticker(input: {
  raffleId: string;
  raffleTitle: string;
  raffleSlug: string;
  ticketNumber: string;
  orderCode: string;
}): DigitalStickerSpec {
  const key = `${input.raffleId}::${input.ticketNumber}`;
  const h0 = fnv1a32(key, 0x9e3779b1);
  const h1 = fnv1a32(key, 0x85ebca77);
  const h2 = fnv1a32(key, 0xc2b2ae3d);
  const h3 = fnv1a32(key, 0x27d4eb2f);

  const rarity = pickRarity(h0 % 10000);
  const pattern = PATTERNS[(h1 >>> 3) % PATTERNS.length];
  const emblem = EMBLEMS[(h2 >>> 5) % EMBLEMS.length];
  const moto = selectMotoTraits(h0, h1, h2, h3);

  // Matriz simétrica 6x6 usando 18 bits (3 cols x 6 rows = 262,144 combinaciones de matriz)
  const identiconMatrix: boolean[][] = [];
  for (let row = 0; row < 6; row += 1) {
    const line: boolean[] = [false, false, false, false, false, false];
    for (let col = 0; col < 3; col += 1) {
      const bitIndex = row * 3 + col;
      const bit = Boolean((h3 >>> bitIndex) & 1);
      line[col] = bit;
      line[5 - col] = bit;
    }
    identiconMatrix.push(line);
  }

  const serialHex = `${h0.toString(16).padStart(4, '0').slice(0, 4)}${h1
    .toString(16)
    .padStart(4, '0')
    .slice(0, 4)}`.toUpperCase();

  return {
    raffleId: input.raffleId,
    raffleTitle: input.raffleTitle,
    raffleSlug: input.raffleSlug,
    ticketNumber: input.ticketNumber,
    orderCode: input.orderCode,
    serialCode: `NDG-${serialHex}`,
    rarity,
    pattern,
    emblem,
    moto,
    identiconMatrix,
    accentRotationDeg: ((h2 % 7) - 3) * 4,
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildPatternMarkup(patternId: string, accent: string): string {
  switch (patternId) {
    case 'grid':
      return `<pattern id="bgPat" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M 60 0 L 0 0 0 60" fill="none" stroke="${accent}" stroke-opacity="0.14" stroke-width="1.5"/>
      </pattern>`;
    case 'stripes':
      return `<pattern id="bgPat" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="12" height="48" fill="${accent}" fill-opacity="0.09"/>
      </pattern>`;
    case 'hex':
      return `<pattern id="bgPat" width="56" height="48" patternUnits="userSpaceOnUse">
        <path d="M14 0l14 8v16l-14 8L0 24V8zM42 24l14 8v16l-14 8-14-8V32z" fill="none" stroke="${accent}" stroke-opacity="0.14" stroke-width="1.5"/>
      </pattern>`;
    case 'checker':
      return `<pattern id="bgPat" width="56" height="56" patternUnits="userSpaceOnUse">
        <rect x="0" y="0" width="28" height="28" fill="${accent}" fill-opacity="0.07"/>
        <rect x="28" y="28" width="28" height="28" fill="${accent}" fill-opacity="0.07"/>
      </pattern>`;
    case 'radar':
      return `<pattern id="bgPat" width="120" height="120" patternUnits="userSpaceOnUse">
        <circle cx="60" cy="60" r="24" fill="none" stroke="${accent}" stroke-opacity="0.13" stroke-width="1.5"/>
        <circle cx="60" cy="60" r="48" fill="none" stroke="${accent}" stroke-opacity="0.09" stroke-width="1.5"/>
      </pattern>`;
    case 'circuit':
      return `<pattern id="bgPat" width="80" height="80" patternUnits="userSpaceOnUse">
        <path d="M0 20h28l12 12h40M20 80V44l12-12" fill="none" stroke="${accent}" stroke-opacity="0.13" stroke-width="1.6"/>
        <circle cx="28" cy="20" r="3" fill="${accent}" fill-opacity="0.25"/>
      </pattern>`;
    case 'diamond':
      return `<pattern id="bgPat" width="52" height="52" patternUnits="userSpaceOnUse">
        <path d="M26 0L52 26L26 52L0 26Z" fill="none" stroke="${accent}" stroke-opacity="0.13" stroke-width="1.4"/>
      </pattern>`;
    default:
      return `<pattern id="bgPat" width="90" height="45" patternUnits="userSpaceOnUse">
        <path d="M0 22 Q22 4 45 22 T90 22" fill="none" stroke="${accent}" stroke-opacity="0.14" stroke-width="1.6"/>
      </pattern>`;
  }
}

function namespaceSvgIds(svg: string, prefix: string): string {
  const ids = new Set<string>();
  svg.replace(/\bid="([^"]+)"/g, (_, id: string) => {
    ids.add(id);
    return _;
  });
  let out = svg;
  for (const id of ids) {
    const safeNew = `${prefix}_${id}`;
    out = out
      .replace(new RegExp(`id="${id}"`, 'g'), `id="${safeNew}"`)
      .replace(new RegExp(`url\\(#${id}\\)`, 'g'), `url(#${safeNew})`);
  }
  return out;
}

export function buildStickerSvgMarkup(
  spec: DigitalStickerSpec,
  options?: {
    embeddedLogoDataUrl?: string | null;
    embeddedArtDataUrl?: string | null;
    logoHref?: string | null;
    responsive?: boolean;
  }
): string {
  const { backdropSvg, characterSvg } = buildStickerCardLayers(spec, options);
  const svgWidth = options?.responsive ? '100%' : '1080';
  const svgHeight = options?.responsive ? '100%' : '1350';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="${svgWidth}" height="${svgHeight}" preserveAspectRatio="xMidYMid meet">
  ${backdropSvg.replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '')}
  ${characterSvg.replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '')}
</svg>`;
}

/**
 * Construye las 2 capas SVG separadas para lograr profundidad 3D real:
 * - backdropSvg: fondo, patrón, marcos, logo y pie (va detrás de las partículas)
 * - characterSvg: Chibi troquelado flotando delante de las partículas traseras
 */
export function buildStickerCardLayers(
  spec: DigitalStickerSpec,
  options?: {
    embeddedLogoDataUrl?: string | null;
    embeddedArtDataUrl?: string | null;
    logoHref?: string | null;
    responsive?: boolean;
  }
): { backdropSvg: string; characterSvg: string } {
  const { rarity, pattern, identiconMatrix } = spec;
  const safeTitle = escapeXml(
    spec.raffleTitle.length > 42 ? `${spec.raffleTitle.slice(0, 41)}…` : spec.raffleTitle
  );
  const safeOrder = escapeXml(spec.orderCode);
  const safeNumber = escapeXml(spec.ticketNumber);

  const identiconRects: string[] = [];
  const cellSize = 15;
  const gap = 3;
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      if (identiconMatrix[r][c]) {
        identiconRects.push(
          `<rect x="${c * (cellSize + gap)}" y="${r * (cellSize + gap)}" width="${cellSize}" height="${cellSize}" rx="3.5" fill="${rarity.accent}"/>`
        );
      } else {
        identiconRects.push(
          `<rect x="${c * (cellSize + gap)}" y="${r * (cellSize + gap)}" width="${cellSize}" height="${cellSize}" rx="3.5" fill="#FFFFFF" fill-opacity="0.06"/>`
        );
      }
    }
  }

  const motoArtSvg = buildMotoStickerSvg(spec.moto, {
    embeddedArtDataUrl: options?.embeddedArtDataUrl,
  });

  const logoSrc = options?.embeddedLogoDataUrl || options?.logoHref || null;
  const logoBlock = logoSrc
    ? `<image href="${escapeXml(logoSrc)}" x="66" y="48" width="270" height="108" preserveAspectRatio="xMinYMid meet"/>`
    : `<text x="76" y="114" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="38" font-weight="900" letter-spacing="-1">NICO <tspan fill="${rarity.accent}">DOGRAU</tspan></text>`;

  const svgWidth = options?.responsive ? '100%' : '1080';
  const svgHeight = options?.responsive ? '100%' : '1350';

  const backdropSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="${svgWidth}" height="${svgHeight}" preserveAspectRatio="xMidYMid meet">
  <defs>
    <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${rarity.bgStart}"/>
      <stop offset="100%" stop-color="${rarity.bgEnd}"/>
    </linearGradient>
    <radialGradient id="glowCenter" cx="50%" cy="44%" r="48%">
      <stop offset="0%" stop-color="${rarity.accent}" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${rarity.accent}" stop-opacity="0"/>
    </radialGradient>
    ${buildPatternMarkup(pattern.id, rarity.accent)}
  </defs>

  <rect width="1080" height="1350" rx="56" fill="url(#cardGrad)"/>
  <rect width="1080" height="1350" rx="56" fill="url(#bgPat)"/>
  <rect width="1080" height="1350" rx="56" fill="url(#glowCenter)"/>

  <rect x="28" y="28" width="1024" height="1294" rx="42" fill="none" stroke="${rarity.border}" stroke-opacity="0.7" stroke-width="3"/>
  <rect x="46" y="46" width="988" height="1258" rx="30" fill="none" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="1.5"/>
</svg>`;

  // Capa elevada (z-20, translateZ 26px): Chibi troquelado + Logo + Badge + Todos los textos 100% nítidos sobre el holo
  const characterSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="${svgWidth}" height="${svgHeight}" preserveAspectRatio="xMidYMid meet">
  ${logoBlock}
  <g transform="translate(688, 72)">
    <rect width="318" height="60" rx="30" fill="#06080D" fill-opacity="0.9"/>
    <rect width="318" height="60" rx="30" fill="${rarity.accentSoft}" stroke="${rarity.border}" stroke-width="2.5"/>
    <text x="159" y="38" text-anchor="middle" fill="${rarity.textAccent}" font-family="ui-monospace, SFMono-Regular, monospace" font-size="22" font-weight="800" letter-spacing="2.5">${escapeXml(rarity.label)}</text>
  </g>

  <g transform="translate(68, 158)">
    <rect width="584" height="36" rx="18" fill="#06080D" fill-opacity="0.82"/>
    <text x="20" y="24" fill="#CBD5E1" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" letter-spacing="2.8">STICKER DIGITAL OFICIAL · NICODOGRAU.CL</text>
  </g>

  <g transform="translate(226, 186) scale(1.5)">
    ${motoArtSvg}
  </g>

  <g transform="translate(230, 756)">
    <rect width="620" height="40" rx="20" fill="#06080D" fill-opacity="0.82"/>
    <text x="310" y="27" text-anchor="middle" fill="#CBD5E1" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="700" letter-spacing="3.5">STICKER COLECCIONABLE · TICKET OFICIAL</text>
  </g>
  <text x="540" y="908" text-anchor="middle" fill="#06080D" fill-opacity="0.7" stroke="#06080D" stroke-width="14" stroke-linejoin="round" font-family="ui-monospace, SFMono-Regular, monospace" font-size="136" font-weight="900" letter-spacing="-3">#${safeNumber}</text>
  <text x="540" y="908" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace, SFMono-Regular, monospace" font-size="136" font-weight="900" letter-spacing="-3">#${safeNumber}</text>

  <g transform="translate(110, 944)">
    <rect width="860" height="86" rx="22" fill="#06080D" fill-opacity="0.92" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="2"/>
    <text x="34" y="34" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700">MOTO / MANIOBRA</text>
    <text x="34" y="65" fill="${rarity.textAccent}" font-family="system-ui, -apple-system, sans-serif" font-size="21" font-weight="800">${escapeXml(spec.moto.model.label)}</text>

    <line x1="310" y1="16" x2="310" y2="70" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="2"/>
    <text x="340" y="34" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700">PINTURA / SERIE</text>
    <text x="340" y="65" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="800">${escapeXml(spec.moto.colorway.label)}</text>

    <line x1="600" y1="16" x2="600" y2="70" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="2"/>
    <text x="630" y="34" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700">ACABADO / ESTELA</text>
    <text x="630" y="65" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="700">${escapeXml(spec.moto.aura.label)}</text>
  </g>

  <g transform="translate(110, 1066)">
    <rect width="860" height="176" rx="24" fill="#06080D" fill-opacity="0.93" stroke="${rarity.border}" stroke-opacity="0.55" stroke-width="2"/>
    <g transform="translate(28, 34)">
      ${identiconRects.join('')}
    </g>
    <text x="164" y="56" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" letter-spacing="2">CAMPAÑA OFICIAL</text>
    <text x="164" y="94" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="800">${safeTitle}</text>
    <text x="164" y="136" fill="#E2E8F0" font-family="ui-monospace, SFMono-Regular, monospace" font-size="21" font-weight="700">ORDEN: ${safeOrder}  ·  SERIAL: ${escapeXml(spec.serialCode)}</text>
  </g>

  <g transform="translate(140, 1262)">
    <rect width="800" height="34" rx="17" fill="#06080D" fill-opacity="0.82"/>
    <text x="400" y="23" text-anchor="middle" fill="#94A3B8" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="600">PROPIEDAD DIGITAL COLECCIONABLE · VERIFICA EN NICODOGRAU.CL/VERIFICAR</text>
  </g>
</svg>`;

  const uid = spec.serialCode.replace(/[^A-Za-z0-9_-]/g, '');
  return {
    backdropSvg: namespaceSvgIds(backdropSvg, `${uid}_b`),
    characterSvg: namespaceSvgIds(characterSvg, `${uid}_c`),
  };
}
