export interface MotoModel {
  id: string;
  label: string;
  webpPath: string;
  pngPath: string;
}

export interface MotoColorway {
  id: string;
  label: string;
  hueDeg: number;
  glowColor: string;
}

export interface MotoTraits {
  model: MotoModel;
  colorway: MotoColorway;
  aura: { id: string; label: string };
}

export const MOTO_MODELS: MotoModel[] = [
  {
    id: 'wheelie-12h',
    label: 'Stunt Wheelie 12h',
    webpPath: '/images/stickers/wheelie-12h.webp',
    pngPath: '/images/stickers/wheelie-12h.png',
  },
  {
    id: 'superbike-1000',
    label: 'Superbike 1000cc',
    webpPath: '/images/stickers/superbike-1000.webp',
    pngPath: '/images/stickers/superbike-1000.png',
  },
  {
    id: 'stoppie-endo',
    label: 'Stoppie / Endo Pro',
    webpPath: '/images/stickers/stoppie-endo.webp',
    pngPath: '/images/stickers/stoppie-endo.png',
  },
  {
    id: 'superman-fmx',
    label: 'Superman FMX',
    webpPath: '/images/stickers/superman-fmx.webp',
    pngPath: '/images/stickers/superman-fmx.png',
  },
  {
    id: 'burnout-drift',
    label: 'Burnout Quema Llanta',
    webpPath: '/images/stickers/burnout-drift.webp',
    pngPath: '/images/stickers/burnout-drift.png',
  },
  {
    id: 'hypersport-turbo',
    label: 'Hypersport 1300 Turbo',
    webpPath: '/images/stickers/hypersport-turbo.webp',
    pngPath: '/images/stickers/hypersport-turbo.png',
  },
  {
    id: 'high-chair',
    label: 'High Chair Stunt',
    webpPath: '/images/stickers/high-chair.webp',
    pngPath: '/images/stickers/high-chair.png',
  },
  {
    id: 'naked-v4',
    label: 'Hyper-Naked V4',
    webpPath: '/images/stickers/naked-v4.webp',
    pngPath: '/images/stickers/naked-v4.png',
  },
  {
    id: 'wheelie-orange-pro',
    label: 'Wheelie Naranja Pro',
    webpPath: '/images/stickers/wheelie-orange-pro.webp',
    pngPath: '/images/stickers/wheelie-orange-pro.png',
  },
  {
    id: 'no-hander-wheelie',
    label: 'Wheelie Sin Manos',
    webpPath: '/images/stickers/no-hander-wheelie.webp',
    pngPath: '/images/stickers/no-hander-wheelie.png',
  },
  {
    id: 'high-chair-yellow',
    label: 'High Chair Amarillo',
    webpPath: '/images/stickers/high-chair-yellow.webp',
    pngPath: '/images/stickers/high-chair-yellow.png',
  },
  {
    id: 'motogp-knee-drag',
    label: 'MotoGP Knee Drag',
    webpPath: '/images/stickers/motogp-knee-drag.webp',
    pngPath: '/images/stickers/motogp-knee-drag.png',
  },
  {
    id: 'motogp-apex-pro',
    label: 'MotoGP Apex Pro',
    webpPath: '/images/stickers/motogp-apex-pro.webp',
    pngPath: '/images/stickers/motogp-apex-pro.png',
  },
  {
    id: 'cafe-racer-cyber',
    label: 'Cyber Café Racer',
    webpPath: '/images/stickers/cafe-racer-cyber.webp',
    pngPath: '/images/stickers/cafe-racer-cyber.png',
  },
  {
    id: 'dragster-nos',
    label: 'Dragster Turbo NOS',
    webpPath: '/images/stickers/dragster-nos.webp',
    pngPath: '/images/stickers/dragster-nos.png',
  },
  {
    id: 'supermoto-drift',
    label: 'Supermoto Drift Pro',
    webpPath: '/images/stickers/supermoto-drift.webp',
    pngPath: '/images/stickers/supermoto-drift.png',
  },
  {
    id: 'supermoto-smoke',
    label: 'Supermoto Humo Drift',
    webpPath: '/images/stickers/supermoto-smoke.webp',
    pngPath: '/images/stickers/supermoto-smoke.png',
  },
  {
    id: 'fmx-whip',
    label: 'FMX Whip Aéreo',
    webpPath: '/images/stickers/fmx-whip.webp',
    pngPath: '/images/stickers/fmx-whip.png',
  },
  {
    id: 'backflip-fmx',
    label: 'Backflip Invertido',
    webpPath: '/images/stickers/backflip-fmx.webp',
    pngPath: '/images/stickers/backflip-fmx.png',
  },
  {
    id: 'trial-vertical',
    label: 'Trial Vertical Stunt',
    webpPath: '/images/stickers/trial-vertical.webp',
    pngPath: '/images/stickers/trial-vertical.png',
  },
];

export const MOTO_COLORWAYS: MotoColorway[] = [
  { id: 'factory', label: 'Edición Fábrica', hueDeg: 0, glowColor: '#FF5A1F' },
  { id: 'factory-pro', label: 'Pintura Original Pro', hueDeg: 0, glowColor: '#FACC15' },
  { id: 'volt-shift', label: 'Variante Voltio', hueDeg: 45, glowColor: '#A3E635' },
  { id: 'emerald-shift', label: 'Variante Esmeralda', hueDeg: 110, glowColor: '#10B981' },
  { id: 'cyan-shift', label: 'Variante Cian Ice', hueDeg: 175, glowColor: '#22D3EE' },
  { id: 'violet-shift', label: 'Variante Ultravioleta', hueDeg: 245, glowColor: '#C084FC' },
  { id: 'crimson-shift', label: 'Variante Carmesí', hueDeg: 310, glowColor: '#FB7185' },
];

export const MOTO_AURAS = [
  { id: 'track-flare', label: 'Destello Pista' },
  { id: 'speed-rings', label: 'Aros Supersónicos' },
  { id: 'apex-rays', label: 'Rayos Apex' },
  { id: 'horizon-grid', label: 'Líneas Turbo' },
  { id: 'clean-cut', label: 'Troquel Puro' },
] as const;

function mix32(a: number, b: number, salt: number): number {
  let x = (a ^ Math.imul(b ^ salt, 0x85ebca6b)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x45d9f3b) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

export function selectMotoTraits(h0: number, h1: number, h2: number, h3: number): MotoTraits {
  return {
    model: MOTO_MODELS[mix32(h0, h2, 0x11) % MOTO_MODELS.length],
    colorway: MOTO_COLORWAYS[mix32(h1, h3, 0x23) % MOTO_COLORWAYS.length],
    aura: MOTO_AURAS[mix32(h2, h0, 0x37) % MOTO_AURAS.length],
  };
}

function renderAuraBackdrop(auraId: string, glowColor: string): string {
  switch (auraId) {
    case 'speed-rings':
      return `
        <circle cx="210" cy="212" r="158" fill="none" stroke="${glowColor}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="14 10"/>
        <circle cx="210" cy="212" r="128" fill="none" stroke="${glowColor}" stroke-opacity="0.16" stroke-width="1.5"/>`;
    case 'apex-rays':
      return `
        <g stroke="${glowColor}" stroke-opacity="0.22" stroke-width="2.5" stroke-linecap="round">
          <line x1="24" y1="168" x2="78" y2="168"/>
          <line x1="16" y1="204" x2="66" y2="204"/>
          <line x1="30" y1="240" x2="84" y2="240"/>
          <line x1="342" y1="168" x2="396" y2="168"/>
          <line x1="354" y1="204" x2="404" y2="204"/>
        </g>`;
    case 'horizon-grid':
      return `
        <path d="M54 334 L132 292 L288 292 L366 334" fill="none" stroke="${glowColor}" stroke-opacity="0.28" stroke-width="2.2"/>`;
    default:
      return '';
  }
}

/**
 * Construye la capa del sticker troquelado de Moto / Stunt HD (viewBox 0 0 420 420)
 * usando ilustración de estudio en PNG/WebP transparente + filtro opcional de colorway.
 */
export function buildMotoStickerSvg(
  traits: MotoTraits,
  options?: { embeddedArtDataUrl?: string | null }
): string {
  const { model, colorway, aura } = traits;
  const imgHref = options?.embeddedArtDataUrl || model.webpPath;
  const useHueShift = colorway.hueDeg !== 0;

  return `
    <defs>
      <radialGradient id="motoBackGlow" cx="50%" cy="52%" r="48%">
        <stop offset="0%" stop-color="${colorway.glowColor}" stop-opacity="0.34"/>
        <stop offset="65%" stop-color="${colorway.glowColor}" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="${colorway.glowColor}" stop-opacity="0"/>
      </radialGradient>
      ${
        useHueShift
          ? `<filter id="motoHueFilter"><feColorMatrix type="hueRotate" values="${colorway.hueDeg}"/></filter>`
          : ''
      }
    </defs>
    <circle cx="210" cy="216" r="176" fill="url(#motoBackGlow)"/>
    ${renderAuraBackdrop(aura.id, colorway.glowColor)}
    <ellipse cx="210" cy="382" rx="134" ry="14" fill="#000000" fill-opacity="0.5"/>
    <image
      href="${imgHref}"
      x="12"
      y="10"
      width="396"
      height="396"
      preserveAspectRatio="xMidYMid meet"
      ${useHueShift ? 'filter="url(#motoHueFilter)"' : ''}
    />
  `;
}
