export interface MotoPalette {
  id: string;
  label: string;
  highlight: string;
  base: string;
  shade: string;
  trim: string;
  metal: string;
}

export interface MotoTraits {
  model: { id: string; label: string };
  palette: MotoPalette;
  decal: { id: string; label: string };
  wheel: (typeof MOTO_WHEELS)[number];
  detail: (typeof MOTO_DETAILS)[number];
  extra: { id: string; label: string };
}

export const MOTO_MODELS = [
  { id: 'superbike', label: 'Superbike 1000cc' },
  { id: 'wheelie-stunt', label: 'Stunt Wheelie 12h' },
  { id: 'stoppie-endo', label: 'Stoppie / Endo Pro' },
  { id: 'supermoto', label: 'Supermotard Stunt' },
  { id: 'naked-hyper', label: 'Hyper-Naked V4' },
  { id: 'no-hander', label: 'Wheelie Sin Manos' },
  { id: 'burnout', label: 'Burnout Quema Llanta' },
  { id: 'cross-fmx', label: 'FMX Salto Aéreo' },
  { id: 'hypersport', label: 'Hypersport Turbo R' },
  { id: 'high-chair', label: 'High Chair Stunt' },
  { id: 'drag-nitro', label: 'Dragster Nitro NOS' },
  { id: 'cafe-cyber', label: 'Cyber Café Racer' },
] as const;

export const MOTO_PALETTES: MotoPalette[] = [
  {
    id: 'dograu-orange',
    label: 'Naranja Do Grau',
    highlight: '#FB923C',
    base: '#FF5A1F',
    shade: '#9A3412',
    trim: '#FDE047',
    metal: '#94A3B8',
  },
  {
    id: 'gp-red',
    label: 'Rojo Ducati GP',
    highlight: '#F87171',
    base: '#E11D48',
    shade: '#881337',
    trim: '#FFFFFF',
    metal: '#CBD5E1',
  },
  {
    id: 'r1-blue',
    label: 'Azul Racing R1',
    highlight: '#38BDF8',
    base: '#0284C7',
    shade: '#075985',
    trim: '#FACC15',
    metal: '#CBD5E1',
  },
  {
    id: 'krt-lime',
    label: 'Verde Ninja KRT',
    highlight: '#A3E635',
    base: '#65A30D',
    shade: '#365314',
    trim: '#22D3EE',
    metal: '#64748B',
  },
  {
    id: 'rossi-yellow',
    label: 'Amarillo Voltio VR',
    highlight: '#FEF08A',
    base: '#EAB308',
    shade: '#854D0E',
    trim: '#38BDF8',
    metal: '#94A3B8',
  },
  {
    id: 'carbon-stealth',
    label: 'Carbono Stealth',
    highlight: '#64748B',
    base: '#272E3F',
    shade: '#0F172A',
    trim: '#FF5A1F',
    metal: '#475569',
  },
  {
    id: 'hrc-white',
    label: 'Blanco Tricolor HRC',
    highlight: '#FFFFFF',
    base: '#E2E8F0',
    shade: '#94A3B8',
    trim: '#EF4444',
    metal: '#475569',
  },
  {
    id: 'neon-purple',
    label: 'Morado Drift',
    highlight: '#C084FC',
    base: '#9333EA',
    shade: '#581C87',
    trim: '#22D3EE',
    metal: '#CBD5E1',
  },
  {
    id: 'hyper-pink',
    label: 'Fucsia Stunt',
    highlight: '#F472B6',
    base: '#EC4899',
    shade: '#9D174D',
    trim: '#FEF08A',
    metal: '#CBD5E1',
  },
  {
    id: 'petronas-cyan',
    label: 'Cian Supersónico',
    highlight: '#67E8F9',
    base: '#06B6D4',
    shade: '#155E75',
    trim: '#A3E635',
    metal: '#94A3B8',
  },
  {
    id: 'gold-champion',
    label: 'Oro Campeón',
    highlight: '#FDE047',
    base: '#F59E0B',
    shade: '#92400E',
    trim: '#FFFFFF',
    metal: '#FEF3C7',
  },
  {
    id: 'mint-toxic',
    label: 'Menta Eléctrica',
    highlight: '#6EE7B7',
    base: '#10B981',
    shade: '#065F46',
    trim: '#FDE047',
    metal: '#CBD5E1',
  },
  {
    id: 'coral-sunset',
    label: 'Coral Atardecer',
    highlight: '#FDA4AF',
    base: '#F43F5E',
    shade: '#9F1239',
    trim: '#FDBA74',
    metal: '#CBD5E1',
  },
  {
    id: 'titanium-raw',
    label: 'Titanio Cepillado',
    highlight: '#E2E8F0',
    base: '#94A3B8',
    shade: '#334155',
    trim: '#38BDF8',
    metal: '#F8FAFC',
  },
];

export const MOTO_DECALS = [
  { id: 'gp-99', label: 'Dorsal Racing #99' },
  { id: 'flames', label: 'Llamas Flame' },
  { id: 'carbon', label: 'Fibra Carbono' },
  { id: 'lightning', label: 'Rayo Nitro' },
  { id: 'camo', label: 'Camo Urbano' },
  { id: 'stripes', label: 'Doble Franja GP' },
  { id: 'circuit', label: 'Trazado Neón' },
  { id: 'dograu-tag', label: 'Edición Do Grau' },
  { id: 'checker', label: 'Bandera A Cuadros' },
  { id: 'clean', label: 'Satinado Puro' },
] as const;

export const MOTO_WHEELS = [
  { id: 'gold-forged', label: 'Doradas Forjadas', rim: '#FBBF24', caliper: '#EF4444' },
  { id: 'chrome-mirror', label: 'Cromo Espejo', rim: '#E2E8F0', caliper: '#38BDF8' },
  { id: 'neon-orange', label: 'Naranja Neón', rim: '#FF5A1F', caliper: '#FACC15' },
  { id: 'bicolor-gp', label: 'Bicolor GP', rim: '#38BDF8', caliper: '#F43F5E' },
  { id: 'stealth-black', label: 'Negro Stealth', rim: '#475569', caliper: '#FF5A1F' },
  { id: 'red-racing', label: 'Rojo Racing', rim: '#EF4444', caliper: '#FDE047' },
  { id: 'ice-cyan', label: 'Cian Hielo', rim: '#22D3EE', caliper: '#A855F7' },
  { id: 'lime-slick', label: 'Lima Pro Slick', rim: '#A3E635', caliper: '#0EA5E9' },
] as const;

export const MOTO_DETAILS = [
  { id: 'iridium', label: 'Visor Iridiscente', visor: 'url(#visorIridium)', light: '#38BDF8' },
  { id: 'gold-mirror', label: 'Visor Oro Espejo', visor: '#FBBF24', light: '#FEF08A' },
  { id: 'angel-led', label: 'Ojo Ángel Dual', visor: '#0EA5E9', light: '#22D3EE' },
  { id: 'x-racing', label: 'Óptica X Racing', visor: '#F43F5E', light: '#FF5A1F' },
  { id: 'devil-red', label: 'Visor Rojo Diablo', visor: '#EF4444', light: '#FB7185' },
  { id: 'triple-neon', label: 'LED Triple Neón', visor: '#A855F7', light: '#C084FC' },
  { id: 'smoke-dark', label: 'Visor Humo Negro', visor: '#334155', light: '#F8FAFC' },
  { id: 'emerald-mx', label: 'Neón Esmeralda', visor: '#10B981', light: '#34D399' },
  { id: 'ice-laser', label: 'Láser Azul Hielo', visor: '#67E8F9', light: '#E0F2FE' },
  { id: 'amber-pro', label: 'Ámbar Endurance', visor: '#F59E0B', light: '#FDE047' },
] as const;

export const MOTO_EXTRAS = [
  { id: 'exhaust-flame', label: 'Fuego Escape Titanio' },
  { id: 'burnout-smoke', label: 'Nube Burnout' },
  { id: 'nitro-bolts', label: 'Rayos Nitro' },
  { id: 'asphalt-sparks', label: 'Chispas Asfalto' },
  { id: 'speed-lines', label: 'Ráfaga Velocidad' },
  { id: 'stunt-crown', label: 'Corona Rey Stunt' },
  { id: 'angel-halo', label: 'Aro Ángel LED' },
  { id: 'racing-wings', label: 'Alas GP' },
  { id: 'nos-bottle', label: 'Botella Nitro NOS' },
  { id: 'checkered-flag', label: 'Bandera Meta' },
  { id: 'stunt-cage', label: 'Jaula Stunt Pro' },
  { id: 'aura-grau', label: 'Aura Do Grau' },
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
    palette: MOTO_PALETTES[mix32(h1, h3, 0x23) % MOTO_PALETTES.length],
    decal: MOTO_DECALS[mix32(h2, h0, 0x37) % MOTO_DECALS.length],
    wheel: MOTO_WHEELS[mix32(h3, h1, 0x4f) % MOTO_WHEELS.length],
    detail: MOTO_DETAILS[mix32(h1, h2, 0x61) % MOTO_DETAILS.length],
    extra: MOTO_EXTRAS[mix32(h2, h3, 0x79) % MOTO_EXTRAS.length],
  };
}

function renderWheel(
  cx: number,
  cy: number,
  r: number,
  rimColor: string,
  caliperColor: string,
  strokeColor: string,
  sw: number,
  isCutout: boolean,
  wideSlick = false
): string {
  const tireW = wideSlick ? r * 0.38 : r * 0.31;
  const innerR = r - tireW * 0.55;
  if (isCutout) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="${sw}"/>`;
  }
  const spokeAngles = [0, 60, 120, 180, 240, 300];
  const spokes = spokeAngles
    .map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const x2 = cx + Math.cos(rad) * (innerR - 3);
      const y2 = cy + Math.sin(rad) * (innerR - 3);
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${rimColor}" stroke-width="5" stroke-linecap="round"/>`;
    })
    .join('');

  return `
    <g>
      <!-- Neumático exterior -->
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0F172A" stroke="${strokeColor}" stroke-width="${sw}"/>
      <!-- Brillo curvo en banda de caucho -->
      <path d="M${cx - r * 0.7} ${cy - r * 0.4} A${r * 0.85} ${r * 0.85} 0 0 1 ${cx + r * 0.5} ${cy - r * 0.65}" fill="none" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Aro / Rin de aleación -->
      <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="#090D16" stroke="${rimColor}" stroke-width="4.5"/>
      <!-- Disco de freno perforado -->
      <circle cx="${cx}" cy="${cy}" r="${(innerR * 0.64).toFixed(1)}" fill="none" stroke="#CBD5E1" stroke-opacity="0.7" stroke-width="3" stroke-dasharray="5 3"/>
      <!-- Rayos deportivos -->
      ${spokes}
      <!-- Pinza Brembo racing -->
      <path d="M${cx + innerR * 0.35} ${cy - innerR * 0.7} L${cx + innerR * 0.82} ${cy - innerR * 0.35} L${cx + innerR * 0.68} ${cy - innerR * 0.05} L${cx + innerR * 0.25} ${cy - innerR * 0.45} Z" fill="${caliperColor}" stroke="${strokeColor}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Eje central -->
      <circle cx="${cx}" cy="${cy}" r="8" fill="${rimColor}" stroke="${strokeColor}" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="3" fill="#090D16"/>
    </g>`;
}

function renderRider(
  pose: 'tuck' | 'wheelie' | 'no-hand' | 'stoppie' | 'high-chair' | 'fmx' | 'stand',
  palette: MotoPalette,
  visorFill: string,
  strokeColor: string,
  sw: number,
  isCutout: boolean
): string {
  const f = (hex: string) => (isCutout ? '#FFFFFF' : hex);
  const jacket = f('#181C26');
  const accent = f(palette.base);
  const trim = f(palette.trim);
  const pants = f('#0F172A');
  const helmetFill = f(palette.highlight);

  if (pose === 'tuck') {
    // Piloto agachado racing sobre superbike/hypersport
    return `
      <g>
        <!-- Pierna / rodillera apoyada -->
        <path d="M180 232 L212 248 L194 282 L172 276 Z" fill="${pants}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Torso agachado aerodinámico -->
        <path d="M158 206 C174 176, 224 168, 252 184 C264 192, 260 214, 240 218 L184 234 Z" fill="${jacket}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${isCutout ? '' : `<path d="M186 196 L236 190" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>`}
        <!-- Brazo hacia manubrio -->
        <path d="M236 198 L266 216 L282 214" fill="none" stroke="${jacket}" stroke-width="${sw + 9}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M236 198 L266 216 L282 214" fill="none" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Casco integral racing -->
        <path d="M228 144 C228 118, 274 116, 282 144 C286 160, 272 174, 248 174 C232 174, 226 160, 228 144 Z" fill="${helmetFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${isCutout ? '' : `<path d="M254 134 L280 144 L276 158 L250 154 Z" fill="${visorFill}" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/><path d="M234 128 Q248 120 264 128" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="3" stroke-linecap="round"/>`}
      </g>`;
  }

  if (pose === 'no-hand') {
    // Stuntman levantando un brazo en celebración durante wheelie
    return `
      <g>
        <path d="M182 228 L216 250 L204 286 L180 282 Z" fill="${pants}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M168 184 C174 152, 206 144, 224 166 L220 226 L174 226 Z" fill="${jacket}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${isCutout ? '' : `<path d="M178 192 L214 192" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>`}
        <!-- Mano sujetando manubrio -->
        <path d="M214 182 L262 204" fill="none" stroke="${strokeColor}" stroke-width="${sw + 7}" stroke-linecap="round"/>
        <path d="M214 182 L262 204" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
        <!-- Brazo libre arriba celebrando -->
        <path d="M182 174 L150 132 L138 112" fill="none" stroke="${strokeColor}" stroke-width="${sw + 8}" stroke-linecap="round"/>
        <path d="M182 174 L150 132 L138 112" fill="none" stroke="${trim}" stroke-width="8" stroke-linecap="round"/>
        <!-- Casco -->
        <circle cx="204" cy="128" r="26" fill="${helmetFill}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<path d="M204 118 L228 124 L224 139 L200 136 Z" fill="${visorFill}" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/>`}
      </g>`;
  }

  if (pose === 'high-chair') {
    // High Chair: sentado sobre el estanque con piernas sobre el manubrio
    return `
      <g>
        <path d="M196 154 C202 128, 228 126, 236 150 L236 202 L198 202 Z" fill="${jacket}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Pierna cruzada sobre manubrio -->
        <path d="M224 192 L268 186 L282 216 L264 222 Z" fill="${pants}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <!-- Brazos atrás al manubrio -->
        <path d="M226 170 L262 202" fill="none" stroke="${strokeColor}" stroke-width="${sw + 6}" stroke-linecap="round"/>
        <path d="M226 170 L262 202" fill="none" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="216" cy="112" r="25" fill="${helmetFill}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<path d="M216 102 L240 108 L236 122 L212 118 Z" fill="${visorFill}" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/>`}
      </g>`;
  }

  if (pose === 'stoppie') {
    // Piloto inclinado hacia adelante manteniendo equilibrio en endo
    return `
      <g>
        <path d="M188 214 L224 234 L214 274 L190 268 Z" fill="${pants}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M174 178 C192 150, 234 152, 248 176 L236 218 L184 218 Z" fill="${jacket}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M236 184 L268 208" fill="none" stroke="${strokeColor}" stroke-width="${sw + 7}" stroke-linecap="round"/>
        <path d="M236 184 L268 208" fill="none" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="238" cy="134" r="25" fill="${helmetFill}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<path d="M240 124 L262 132 L258 146 L236 142 Z" fill="${visorFill}" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/>`}
      </g>`;
  }

  // Stand / wheelie / fmx clásico agresivo de stuntman
  return `
    <g>
      <!-- Pierna en estribo trasero (footpeg / scrape bar) -->
      <path d="M170 218 L204 246 L192 288 L168 282 Z" fill="${pants}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      <!-- Polerón street Do Grau -->
      <path d="M164 178 C172 146, 208 144, 224 166 L218 224 L170 222 Z" fill="${jacket}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${isCutout ? '' : `<path d="M174 186 L212 186" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>`}
      <!-- Brazo firme al manillar -->
      <path d="M214 176 L262 204" fill="none" stroke="${strokeColor}" stroke-width="${sw + 7}" stroke-linecap="round"/>
      <path d="M214 176 L262 204" fill="none" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>
      <!-- Casco integral con visera deportiva -->
      <circle cx="204" cy="126" r="26" fill="${helmetFill}" stroke="${strokeColor}" stroke-width="${sw}"/>
      ${isCutout ? '' : `<path d="M204 116 L228 122 L224 137 L200 134 Z" fill="${visorFill}" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/><path d="M186 110 Q202 100 218 110" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="3" stroke-linecap="round"/>`}
    </g>`;
}

function renderDecalOverlay(decalId: string, palette: MotoPalette): string {
  switch (decalId) {
    case 'gp-99':
      return `<text x="218" y="242" text-anchor="middle" fill="${palette.trim}" stroke="#090D16" stroke-width="3" paint-order="stroke" font-family="ui-monospace, monospace" font-size="22" font-weight="900">99</text>`;
    case 'flames':
      return `<path d="M196 244 Q214 226 232 238 Q220 244 238 250 Q212 256 196 244 Z" fill="${palette.trim}" stroke="#090D16" stroke-width="2"/>`;
    case 'lightning':
      return `<path d="M204 224 L224 224 L214 238 L228 238 L202 260 L210 242 L196 242 Z" fill="${palette.trim}" stroke="#090D16" stroke-width="2"/>`;
    case 'stripes':
      return `<path d="M192 224 L244 236 M192 234 L244 246" stroke="${palette.trim}" stroke-width="5" stroke-linecap="round"/>`;
    case 'dograu-tag':
      return `<text x="220" y="240" text-anchor="middle" fill="#FFFFFF" stroke="#090D16" stroke-width="3" paint-order="stroke" font-family="system-ui, sans-serif" font-size="13" font-weight="900" letter-spacing="1">DO GRAU</text>`;
    case 'checker':
      return `
        <g transform="translate(198, 224) skewX(-15)">
          <rect x="0" y="0" width="9" height="9" fill="#FFFFFF"/><rect x="9" y="0" width="9" height="9" fill="#090D16"/>
          <rect x="18" y="0" width="9" height="9" fill="#FFFFFF"/><rect x="9" y="9" width="9" height="9" fill="#FFFFFF"/>
          <rect x="0" y="9" width="9" height="9" fill="#090D16"/><rect x="18" y="9" width="9" height="9" fill="#090D16"/>
        </g>`;
    case 'circuit':
      return `<path d="M192 234 L210 234 L218 244 L240 244" fill="none" stroke="${palette.trim}" stroke-width="3.5" stroke-linecap="round"/><circle cx="192" cy="234" r="3" fill="${palette.trim}"/><circle cx="240" cy="244" r="3" fill="${palette.trim}"/>`;
    case 'camo':
      return `<path d="M196 226 Q216 218 226 232 Q210 242 194 236 Z" fill="${palette.shade}" fill-opacity="0.75"/><path d="M222 238 Q242 232 246 246 Q226 252 218 244 Z" fill="${palette.trim}" fill-opacity="0.65"/>`;
    default:
      return '';
  }
}

function renderMotoChassis(
  modelId: string,
  palette: MotoPalette,
  wheelStyle: (typeof MOTO_WHEELS)[number],
  detailStyle: (typeof MOTO_DETAILS)[number],
  decalId: string,
  strokeColor: string,
  sw: number,
  isCutout: boolean
): string {
  const bodyFill = isCutout ? '#FFFFFF' : 'url(#motoPaintGrad)';
  const darkPart = isCutout ? '#FFFFFF' : '#1E293B';
  const metalPart = isCutout ? '#FFFFFF' : 'url(#motoMetalGrad)';
  const forkGold = isCutout ? '#FFFFFF' : '#F59E0B';

  const isDrag = modelId === 'drag-nitro';
  const isCrossOrMotard = modelId === 'supermoto' || modelId === 'cross-fmx';
  const isNaked = modelId === 'naked-hyper';
  const isCafe = modelId === 'cafe-cyber';
  const isHypersport = modelId === 'hypersport';

  const rearX = isDrag ? 84 : 106;
  const rearY = 294;
  const frontX = isHypersport ? 324 : 312;
  const frontY = 294;
  const wheelR = isCrossOrMotard ? 48 : 46;

  // Colectores + Escape racing de titanio
  const exhaust = `
    <path d="M188 276 L112 252 C104 250, 96 258, 102 266 L174 288 Z" fill="${metalPart}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${isCutout ? '' : `<path d="M104 256 L124 262" stroke="#38BDF8" stroke-opacity="0.7" stroke-width="5" stroke-linecap="round"/>`}`;

  // Basculante trasero + Amortiguador
  const swingarm = `
    <path d="M${rearX} ${rearY} L174 274 L178 292 L${rearX + 6} ${rearY + 6} Z" fill="${darkPart}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  // Horquilla invertida delantera + Guardabarros
  const frontFork = `
    <line x1="266" y1="196" x2="${frontX}" y2="${frontY}" stroke="${strokeColor}" stroke-width="${sw + 9}" stroke-linecap="round"/>
    <line x1="266" y1="196" x2="${frontX}" y2="${frontY}" stroke="${forkGold}" stroke-width="7" stroke-linecap="round"/>
    ${
      isCrossOrMotard
        ? `<path d="M276 218 Q318 202 350 226 Q326 232 284 228 Z" fill="${bodyFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`
        : `<path d="M${frontX - 38} ${frontY - 38} Q${frontX} ${frontY - 56} ${frontX + 36} ${frontY - 26} Q${frontX} ${frontY - 36} ${frontX - 34} ${frontY - 26} Z" fill="${darkPart}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`
    }`;

  // Bloque Motor central
  const engineBlock = `
    <path d="M168 238 L244 238 L234 290 L176 290 Z" fill="${darkPart}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${
      isNaked && !isCutout
        ? `<path d="M236 250 Q254 268 240 286 M226 252 Q242 268 230 286" fill="none" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round"/><path d="M174 242 L236 242 L202 272 Z" fill="none" stroke="${palette.trim}" stroke-width="4" stroke-linejoin="round"/>`
        : ''
    }`;

  // Carrocería principal (Carenado / Estanque / Colín)
  let bodywork = '';
  if (isCafe) {
    bodywork = `
      <!-- Asiento colín café racer + estanque esculpido -->
      <path d="M104 202 C122 184, 154 198, 174 218 L244 212 C256 212, 268 204, 258 192 C238 180, 200 184, 178 206 L112 214 Z" fill="${bodyFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      <!-- Faro redondo clásico + X LED -->
      <circle cx="290" cy="208" r="19" fill="${darkPart}" stroke="${strokeColor}" stroke-width="${sw}"/>
      ${isCutout ? '' : `<circle cx="290" cy="208" r="12" fill="${detailStyle.light}"/><path d="M282 200 L298 216 M298 200 L282 216" stroke="#090D16" stroke-width="3.2" stroke-linecap="round"/>`}`;
  } else if (isCrossOrMotard) {
    bodywork = `
      <!-- Colín alto + estanque delgado cross/motard -->
      <path d="M84 194 L168 210 L216 196 L264 206 L252 246 L168 242 L114 218 Z" fill="${bodyFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      <!-- Careta MX frontal + Manillar alto -->
      <path d="M266 184 L296 194 L286 220 L262 214 Z" fill="${bodyFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${isCutout ? '' : `<rect x="276" y="198" width="14" height="10" rx="3" fill="${detailStyle.light}"/>`}`;
  } else if (isNaked) {
    bodywork = `
      <!-- Colín corto afilado + tanque musculoso streetfighter -->
      <path d="M108 192 L166 216 L204 194 L260 202 L264 234 L170 238 L124 214 Z" fill="${bodyFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      <!-- Careta streetfighter agresiva -->
      <path d="M268 196 L304 208 L292 230 L264 224 Z" fill="${darkPart}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${isCutout ? '' : `<path d="M282 208 L302 212 L292 222 Z" fill="${detailStyle.light}"/>`}`;
  } else {
    // Superbike / Hypersport / Stunt full fairing
    const noseExtend = isHypersport ? 344 : 332;
    bodywork = `
      <!-- Colín afilado + Tanque Racing + Carenado Aerodinámico -->
      <path d="M98 184 L168 214 L204 194 C224 186, 250 192, 266 206 L${noseExtend} 222 C336 244, 304 268, 254 274 L176 274 L152 234 L112 208 Z"
        fill="${bodyFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      <!-- Parabrisas burbuja ahumado -->
      <path d="M260 198 Q284 176 312 198 L292 210 Z" fill="${darkPart}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
      <!-- Alerón MotoGP -->
      ${isCutout ? '' : `<path d="M276 232 L310 228 L304 240 L272 242 Z" fill="${palette.trim}" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round"/>`}
      <!-- Faro LED afilado -->
      ${isCutout ? '' : `<path d="M${noseExtend - 28} 218 L${noseExtend - 2} 222 L${noseExtend - 14} 233 Z" fill="${detailStyle.light}"/>`}`;
  }

  // Semimanillar + asiento negro
  const seatAndBars = isCutout
    ? ''
    : `
      <path d="M138 206 Q168 220 196 208 L192 220 Q168 232 136 216 Z" fill="#090D16"/>
      <path d="M254 198 L272 192" stroke="#E2E8F0" stroke-width="5.5" stroke-linecap="round"/>`;

  return `
    ${swingarm}
    ${exhaust}
    ${engineBlock}
    ${frontFork}
    ${renderWheel(rearX, rearY, wheelR, wheelStyle.rim, wheelStyle.caliper, strokeColor, sw, isCutout, isDrag)}
    ${renderWheel(frontX, frontY, wheelR - 2, wheelStyle.rim, wheelStyle.caliper, strokeColor, sw, isCutout, false)}
    ${bodywork}
    ${seatAndBars}
    ${!isCutout ? renderDecalOverlay(decalId, palette) : ''}
  `;
}

function getModelTransformAndPose(modelId: string): {
  transform: string;
  pose: 'tuck' | 'wheelie' | 'no-hand' | 'stoppie' | 'high-chair' | 'fmx' | 'stand';
} {
  switch (modelId) {
    case 'wheelie-stunt':
      // Pivotea sobre eje trasero (106, 294) levantando -42deg
      return { transform: 'translate(22, 46) rotate(-42, 106, 294)', pose: 'wheelie' };
    case 'no-hander':
      return { transform: 'translate(20, 42) rotate(-36, 106, 294)', pose: 'no-hand' };
    case 'high-chair':
      return { transform: 'translate(20, 44) rotate(-38, 106, 294)', pose: 'high-chair' };
    case 'stoppie-endo':
      // Pivotea sobre rueda delantera (312, 294) levantando la cola +38deg
      return { transform: 'translate(-22, 42) rotate(38, 312, 294)', pose: 'stoppie' };
    case 'cross-fmx':
      return { transform: 'translate(0, -18) rotate(-18, 210, 240)', pose: 'fmx' };
    case 'supermoto':
    case 'burnout':
      return { transform: 'translate(0, 12)', pose: 'stand' };
    default:
      return { transform: 'translate(0, 18)', pose: 'tuck' };
  }
}

function renderExtraBack(
  extraId: string,
  modelId: string,
  palette: MotoPalette,
  strokeColor: string,
  sw: number,
  isCutout: boolean
): string {
  const f = (hex: string) => (isCutout ? '#FFFFFF' : hex);
  if (extraId === 'burnout-smoke' || modelId === 'burnout') {
    return `
      <g>
        <circle cx="96" cy="316" r="28" fill="${f('#E2E8F0')}" stroke="${strokeColor}" stroke-width="${sw}"/>
        <circle cx="64" cy="300" r="24" fill="${f('#CBD5E1')}" stroke="${strokeColor}" stroke-width="${sw}"/>
        <circle cx="72" cy="268" r="19" fill="${f('#F8FAFC')}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}"/>
      </g>`;
  }

  switch (extraId) {
    case 'exhaust-flame':
      return `
        <path d="M114 282 L58 298 L76 312 L44 332 L98 322 L118 300 Z" fill="${f('#FF5A1F')}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${isCutout ? '' : `<path d="M108 288 L72 302 L94 314 Z" fill="#38BDF8"/>`}`;
    case 'nitro-bolts':
      return `
        <path d="M62 178 L98 158 L82 194 L112 188 L74 226 Z" fill="${f('#38BDF8')}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
        <path d="M358 178 L322 158 L338 194 L308 188 L346 226 Z" fill="${f('#FACC15')}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>`;
    case 'racing-wings':
      return `
        <path d="M160 198 Q78 148 92 212 Q108 242 162 232 Z" fill="${f(palette.trim)}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M260 198 Q342 148 328 212 Q312 242 258 232 Z" fill="${f(palette.trim)}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'checkered-flag':
      return `
        <path d="M66 130 L144 106 L154 164 L78 186 Z" fill="${f('#FFFFFF')}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <line x1="66" y1="126" x2="86" y2="244" stroke="${strokeColor}" stroke-width="${sw + 2}" stroke-linecap="round"/>
        ${isCutout ? '' : `<path d="M84 128 L108 121 L113 144 L89 151 Z M112 144 L138 136 L143 160 L117 167 Z" fill="#090D16"/>`}`;
    case 'aura-grau':
      return `
        <path d="M74 344 Q62 292 96 270 Q96 300 118 292 Q114 326 136 346 Z" fill="${f(palette.base)}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
        <path d="M346 344 Q358 292 324 270 Q324 300 302 292 Q306 326 284 346 Z" fill="${f(palette.base)}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>`;
    default:
      return '';
  }
}

function renderExtraFront(
  extraId: string,
  modelId: string,
  palette: MotoPalette,
  strokeColor: string
): string {
  switch (extraId) {
    case 'asphalt-sparks':
      return `
        <g>
          <path d="M104 346 L82 332 M98 354 L66 352 M116 356 L92 372 M130 348 L156 362" stroke="#FACC15" stroke-width="5" stroke-linecap="round"/>
          <circle cx="78" cy="330" r="3.5" fill="#FFFFFF"/><circle cx="64" cy="352" r="3" fill="#FF5A1F"/>
        </g>`;
    case 'speed-lines':
      return `
        <g stroke="${palette.highlight}" stroke-opacity="0.85" stroke-width="4.5" stroke-linecap="round">
          <line x1="48" y1="208" x2="108" y2="208"/>
          <line x1="36" y1="236" x2="88" y2="236"/>
          <line x1="56" y1="264" x2="112" y2="264"/>
        </g>`;
    case 'stunt-crown':
      return `
        <g transform="translate(174, 34)">
          <path d="M4 36 L0 8 L20 22 L36 0 L52 22 L72 8 L68 36 Z" fill="#FBBF24" stroke="${strokeColor}" stroke-width="5" stroke-linejoin="round"/>
          <circle cx="36" cy="22" r="4" fill="#EF4444"/>
        </g>`;
    case 'angel-halo':
      return `
        <ellipse cx="210" cy="48" rx="52" ry="11" fill="none" stroke="${strokeColor}" stroke-width="8"/>
        <ellipse cx="210" cy="48" rx="52" ry="11" fill="none" stroke="#22D3EE" stroke-width="4"/>`;
    case 'nos-bottle':
      return `
        <g transform="translate(132, 260) rotate(-14)">
          <rect width="38" height="16" rx="7" fill="#0284C7" stroke="${strokeColor}" stroke-width="4"/>
          <text x="19" y="12" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace, monospace" font-size="9" font-weight="900">NOS</text>
        </g>`;
    case 'stunt-cage':
      return modelId === 'stoppie-endo'
        ? ''
        : `<path d="M188 264 L226 264 L234 294 L196 294 Z" fill="none" stroke="${palette.trim}" stroke-width="5.5" stroke-linejoin="round"/>`;
    default:
      return '';
  }
}

/**
 * Construye el sticker vectorial 2.5D de Moto / Stuntman (viewBox 0 0 420 420)
 * con 12 modelos y maniobras, troquelado blanco grueso, sombreado metálico y efectos stunt.
 */
export function buildMotoStickerSvg(traits: MotoTraits): string {
  const { model, palette, decal, wheel, detail, extra } = traits;
  const ink = '#090D16';
  const { transform, pose } = getModelTransformAndPose(model.id);

  const defs = `
    <defs>
      <linearGradient id="motoPaintGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${palette.highlight}"/>
        <stop offset="52%" stop-color="${palette.base}"/>
        <stop offset="100%" stop-color="${palette.shade}"/>
      </linearGradient>
      <linearGradient id="motoMetalGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="50%" stop-color="${palette.metal}"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="visorIridium" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38BDF8"/>
        <stop offset="50%" stop-color="#C084FC"/>
        <stop offset="100%" stop-color="#F43F5E"/>
      </linearGradient>
    </defs>`;

  const silhouetteLayer = (strokeCol: string, sw: number, isCutout: boolean) => `
    ${renderExtraBack(extra.id, model.id, palette, strokeCol, sw, isCutout)}
    <g transform="${transform}">
      ${renderRider(pose, palette, detail.visor, strokeCol, sw, isCutout)}
      ${renderMotoChassis(model.id, palette, wheel, detail, decal.id, strokeCol, sw, isCutout)}
    </g>
  `;

  return `
    ${defs}
    <!-- Sombra proyectada sobre el asfalto -->
    <ellipse cx="210" cy="364" rx="136" ry="18" fill="#000000" fill-opacity="0.52"/>
    <!-- Sombra del troquelado -->
    <g transform="translate(0, 7)" opacity="0.3">
      ${silhouetteLayer('#000000', 26, true)}
    </g>
    <!-- Borde blanco grueso troquelado de sticker físico -->
    <g>
      ${silhouetteLayer('#FFFFFF', 24, true)}
    </g>
    <!-- Moto y Piloto Stunt ilustrados 2.5D -->
    <g>
      ${silhouetteLayer(ink, 6.2, false)}
      ${renderExtraFront(extra.id, model.id, palette, ink)}
    </g>
  `;
}
