export interface ChibiPalette {
  id: string;
  label: string;
  highlight: string;
  base: string;
  shade: string;
  belly: string;
  earInner: string;
}

export interface ChibiTraits {
  head: { id: string; label: string };
  pose: { id: string; label: string };
  palette: ChibiPalette;
  pattern: { id: string; label: string };
  eyes: { id: string; label: string };
  mouth: { id: string; label: string };
  accessory: { id: string; label: string };
}

export const CHIBI_HEADS = [
  { id: 'cat', label: 'Gato Urbano' },
  { id: 'devil', label: 'Diablillo' },
  { id: 'bear', label: 'Osito Street' },
  { id: 'hoodie', label: 'Capucha Do Grau' },
  { id: 'crest', label: 'Cresta Nitro' },
  { id: 'bun', label: 'Conejo Orejón' },
  { id: 'helmet', label: 'Casco Stunt' },
  { id: 'spikes', label: 'Púas Eléctricas' },
  { id: 'fox', label: 'Zorro Nitro' },
  { id: 'wolf', label: 'Lobo Feroz' },
  { id: 'rooster', label: 'Gallo Street' },
  { id: 'frog', label: 'Rana Píkara' },
  { id: 'mouse', label: 'Ratón Callejero' },
  { id: 'alien', label: 'Alien Cósmico' },
  { id: 'skull', label: 'Calavera Stunt' },
  { id: 'robot', label: 'Cyborg Mecha' },
] as const;

export const CHIBI_POSES = [
  { id: 'crossed', label: 'Brazos Cruzados' },
  { id: 'wave', label: 'Saludo Stunt' },
  { id: 'street', label: 'Pose Street' },
  { id: 'sit', label: 'Sentado Relax' },
  { id: 'hero', label: 'Puños Cintura' },
  { id: 'peace', label: 'Victoria V-Sign' },
] as const;

export const CHIBI_PALETTES: ChibiPalette[] = [
  {
    id: 'electric-blue',
    label: 'Azul Eléctrico',
    highlight: '#38BDF8',
    base: '#0284C7',
    shade: '#075985',
    belly: '#BAE6FD',
    earInner: '#0C4A6E',
  },
  {
    id: 'dograu-orange',
    label: 'Naranja Do Grau',
    highlight: '#FB923C',
    base: '#FF5A1F',
    shade: '#9A3412',
    belly: '#FED7AA',
    earInner: '#7C2D12',
  },
  {
    id: 'neon-yellow',
    label: 'Amarillo Neón',
    highlight: '#FEF08A',
    base: '#FACC15',
    shade: '#A16207',
    belly: '#FEF9C3',
    earInner: '#713F12',
  },
  {
    id: 'crimson-red',
    label: 'Rojo Diablo',
    highlight: '#F87171',
    base: '#EF4444',
    shade: '#991B1B',
    belly: '#FECACA',
    earInner: '#7F1D1D',
  },
  {
    id: 'street-white',
    label: 'Blanco Street',
    highlight: '#FFFFFF',
    base: '#E2E8F0',
    shade: '#94A3B8',
    belly: '#FFFFFF',
    earInner: '#475569',
  },
  {
    id: 'carbon-dark',
    label: 'Carbono Oscuro',
    highlight: '#475569',
    base: '#272E3F',
    shade: '#0F172A',
    belly: '#64748B',
    earInner: '#FF5A1F',
  },
  {
    id: 'toxic-mint',
    label: 'Menta Eléctrica',
    highlight: '#34D399',
    base: '#10B981',
    shade: '#065F46',
    belly: '#A7F3D0',
    earInner: '#064E3B',
  },
  {
    id: 'gold-chrome',
    label: 'Oro Colección',
    highlight: '#FDE047',
    base: '#F59E0B',
    shade: '#92400E',
    belly: '#FEF3C7',
    earInner: '#78350F',
  },
  {
    id: 'cyber-purple',
    label: 'Morado Cósmico',
    highlight: '#C084FC',
    base: '#9333EA',
    shade: '#581C87',
    belly: '#E9D5FF',
    earInner: '#3B0764',
  },
  {
    id: 'hyper-pink',
    label: 'Fucsia Stunt',
    highlight: '#F472B6',
    base: '#EC4899',
    shade: '#9D174D',
    belly: '#FBCFE8',
    earInner: '#831843',
  },
  {
    id: 'arctic-cyan',
    label: 'Cian Glacial',
    highlight: '#A5F3FC',
    base: '#06B6D4',
    shade: '#155E75',
    belly: '#ECFEFF',
    earInner: '#164E63',
  },
  {
    id: 'toxic-lime',
    label: 'Lima Radiactivo',
    highlight: '#D9F99D',
    base: '#84CC16',
    shade: '#3F6212',
    belly: '#ECFCCB',
    earInner: '#365314',
  },
  {
    id: 'sunset-coral',
    label: 'Coral Racing',
    highlight: '#FDA4AF',
    base: '#F43F5E',
    shade: '#9F1239',
    belly: '#FFE4E6',
    earInner: '#881337',
  },
  {
    id: 'espresso-cream',
    label: 'Café Vintage',
    highlight: '#D6B38D',
    base: '#9A6B47',
    shade: '#56351E',
    belly: '#F5E6D3',
    earInner: '#3F2312',
  },
];

export const CHIBI_PATTERNS = [
  { id: 'solid', label: 'Clásico Cel' },
  { id: 'tiger', label: 'Rayas Tigre' },
  { id: 'spots', label: 'Manchas Nitro' },
  { id: 'stitches', label: 'Costuras Vudú' },
  { id: 'belly', label: 'Pecho Bicolor' },
  { id: 'street', label: 'Polerón Do Grau' },
  { id: 'biker-jacket', label: 'Chaqueta Biker' },
  { id: 'racing-jersey', label: 'Polera #99' },
  { id: 'camo-urban', label: 'Camo Urbano' },
  { id: 'cyber-circuits', label: 'Circuitos Neón' },
] as const;

export const CHIBI_EYES = [
  { id: 'big-amber', label: 'Ámbar Glossy' },
  { id: 'angry', label: 'Mirada Ruda' },
  { id: 'cool', label: 'Relajado Cool' },
  { id: 'fierce-red', label: 'Ojos Fuego' },
  { id: 'hetero', label: 'Heterocromía' },
  { id: 'goggles', label: 'Antiparras Stunt' },
  { id: 'wink', label: 'Guiño Pícaro' },
  { id: 'emerald-glow', label: 'Neón Verde' },
  { id: 'star-anime', label: 'Estrella Anime' },
  { id: 'cyber-visor', label: 'Visor LED' },
  { id: 'hypno', label: 'Espiral Loco' },
  { id: 'x-punk', label: 'Parche X-Punk' },
] as const;

export const CHIBI_MOUTHS = [
  { id: 'shark', label: 'Dientes Tiburón' },
  { id: 'grin', label: 'Sonrisa Grande' },
  { id: 'blep', label: 'Lengüita Afuera' },
  { id: 'smirk', label: 'Colmillo Ladino' },
  { id: 'bandana', label: 'Máscara Do Grau' },
  { id: 'serious', label: 'Actitud Seria' },
  { id: 'fangs', label: 'Doble Colmillo' },
  { id: 'cat-three', label: 'Sonrisa :3' },
  { id: 'shock', label: 'Asombro Pop' },
  { id: 'bubblegum', label: 'Chicle Pop' },
] as const;

export const CHIBI_ACCESSORIES = [
  { id: 'tail', label: 'Cola Rayada' },
  { id: 'sparks', label: 'Rayos Nitro' },
  { id: 'chain', label: 'Cadena Dorada' },
  { id: 'crown', label: 'Corona Real' },
  { id: 'bag', label: 'Bolso Street' },
  { id: 'ticket', label: 'Ticket Dorado' },
  { id: 'wings', label: 'Alitas Diablillo' },
  { id: 'headphones', label: 'Audífonos DJ' },
  { id: 'cap-back', label: 'Gorra Street' },
  { id: 'halo', label: 'Aureola Glitch' },
  { id: 'scarf', label: 'Pañuelo Piloto' },
  { id: 'sunglasses-top', label: 'Gafas En Frente' },
  { id: 'flame-aura', label: 'Aura Fuego' },
  { id: 'jetpack', label: 'Escapes Dobles' },
] as const;

function mix32(a: number, b: number, salt: number): number {
  let x = (a ^ Math.imul(b ^ salt, 0x85ebca6b)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x45d9f3b) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

export function selectChibiTraits(h0: number, h1: number, h2: number, h3: number): ChibiTraits {
  return {
    head: CHIBI_HEADS[mix32(h0, h2, 0x11) % CHIBI_HEADS.length],
    pose: CHIBI_POSES[mix32(h3, h1, 0x23) % CHIBI_POSES.length],
    palette: CHIBI_PALETTES[mix32(h1, h3, 0x37) % CHIBI_PALETTES.length],
    pattern: CHIBI_PATTERNS[mix32(h2, h0, 0x4f) % CHIBI_PATTERNS.length],
    eyes: CHIBI_EYES[mix32(h3, h0, 0x61) % CHIBI_EYES.length],
    mouth: CHIBI_MOUTHS[mix32(h1, h2, 0x79) % CHIBI_MOUTHS.length],
    accessory: CHIBI_ACCESSORIES[mix32(h2, h3, 0x9b) % CHIBI_ACCESSORIES.length],
  };
}

// 5 siluetas craneales distintas para romper la monotonía entre especies
function getHeadSilhouettePath(headId: string): string {
  switch (headId) {
    case 'cat':
    case 'fox':
    case 'wolf':
      // Felina / cánida con cachetes marcados hacia los lados
      return 'M210 74 C272 74, 318 106, 326 158 C334 198, 308 258, 210 266 C112 258, 86 198, 94 158 C102 106, 148 74, 210 74 Z';
    case 'rooster':
    case 'frog':
    case 'mouse':
      // Gordita ancha / forma pera baja con mejillas muy redondas
      return 'M210 82 C266 82, 318 118, 330 176 C338 228, 286 268, 210 268 C134 268, 82 228, 90 176 C102 118, 154 82, 210 82 Z';
    case 'alien':
    case 'skull':
      // Cabeza bombilla / cráneo ancho arriba y mentón fino abajo
      return 'M210 66 C284 66, 332 106, 324 166 C318 214, 268 268, 210 268 C152 268, 102 214, 96 166 C88 106, 136 66, 210 66 Z';
    case 'robot':
      // Casco/cabeza mecha cuadrada-redondeada con bordes biselados
      return 'M140 76 L280 76 C312 76, 326 94, 326 130 L326 210 C326 246, 302 266, 264 266 L156 266 C118 266, 94 246, 94 210 L94 130 C94 94, 108 76, 140 76 Z';
    default:
      // Clásica orgánica tipo vinyl toy
      return 'M210 74 C278 74, 326 112, 326 172 C326 228, 280 268, 210 268 C140 268, 94 228, 94 172 C94 112, 142 74, 210 74 Z';
  }
}

function renderHeadExtensions(
  headId: string,
  fillUrl: string,
  earInner: string,
  palette: ChibiPalette,
  strokeColor: string,
  sw: number,
  isCutout: boolean
): string {
  const inner = (d: string) =>
    isCutout
      ? ''
      : `<path d="${d}" fill="${earInner}" stroke="${strokeColor}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;

  switch (headId) {
    case 'cat':
      return `
        <path d="M126 144 C106 102, 102 64, 114 52 C126 42, 156 64, 180 96 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${inner('M128 128 C116 98, 116 74, 124 68 C132 64, 150 78, 166 98 Z')}
        <path d="M294 144 C314 102, 318 64, 306 52 C294 42, 264 64, 240 96 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${inner('M292 128 C304 98, 304 74, 296 68 C288 64, 270 78, 254 98 Z')}`;
    case 'fox':
      return `
        <path d="M116 148 C84 104, 82 54, 104 42 C126 32, 158 64, 178 96 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${inner('M120 130 C98 96, 98 64, 110 58 C122 52, 146 74, 164 98 Z')}
        <path d="M304 148 C336 104, 338 54, 316 42 C294 32, 262 64, 242 96 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${inner('M300 130 C322 96, 322 64, 310 58 C298 52, 274 74, 256 98 Z')}
        <path d="M90 176 L72 186 L88 198 L76 212 L104 212 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
        <path d="M330 176 L348 186 L332 198 L344 212 L316 212 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>`;
    case 'wolf':
      return `
        <path d="M120 138 L92 48 L156 80 L170 46 L186 84 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M300 138 L328 48 L264 80 L250 46 L234 84 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${isCutout ? '' : `<path d="M188 76 L210 42 L232 76 Z" fill="${palette.shade}" stroke="${strokeColor}" stroke-width="4" stroke-linejoin="round"/>`}`;
    case 'devil':
      return `
        <path d="M138 104 C106 84, 98 48, 116 34 C128 26, 150 56, 170 84 Z" fill="${isCutout ? '#FFFFFF' : '#FDE68A'}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M282 104 C314 84, 322 48, 304 34 C292 26, 270 56, 250 84 Z" fill="${isCutout ? '#FFFFFF' : '#FDE68A'}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M104 164 Q76 154 84 174 Q90 186 104 184 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M316 164 Q344 154 336 174 Q330 186 316 184 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'bear':
      return `
        <circle cx="116" cy="96" r="35" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<circle cx="118" cy="98" r="18" fill="${earInner}"/>`}
        <circle cx="304" cy="96" r="35" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<circle cx="302" cy="98" r="18" fill="${earInner}"/>`}`;
    case 'mouse':
      return `
        <circle cx="106" cy="96" r="46" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<circle cx="108" cy="98" r="28" fill="#FDA4AF" stroke="${strokeColor}" stroke-width="3"/>`}
        <circle cx="314" cy="96" r="46" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<circle cx="312" cy="98" r="28" fill="#FDA4AF" stroke="${strokeColor}" stroke-width="3"/>`}`;
    case 'rooster':
      return `
        <path d="M168 92 C164 46, 182 32, 194 48 C202 22, 224 22, 230 50 C244 36, 260 54, 250 92 Z" fill="${isCutout ? '#FFFFFF' : '#EF4444'}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M94 176 L68 188 L88 202 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
        <path d="M326 176 L352 188 L332 202 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>`;
    case 'frog':
      return `
        <ellipse cx="148" cy="108" rx="34" ry="24" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}"/>
        <ellipse cx="272" cy="108" rx="34" ry="24" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<ellipse cx="116" cy="202" rx="18" ry="11" fill="${palette.belly}" fill-opacity="0.75"/><ellipse cx="304" cy="202" rx="18" ry="11" fill="${palette.belly}" fill-opacity="0.75"/>`}`;
    case 'alien':
      return `
        <path d="M210 72 Q210 38 228 32" fill="none" stroke="${strokeColor}" stroke-width="${Math.max(6, sw)}" stroke-linecap="round"/>
        <circle cx="232" cy="30" r="14" fill="${isCutout ? '#FFFFFF' : '#A3E635'}" stroke="${strokeColor}" stroke-width="${Math.max(4.5, sw - 2)}"/>
        <path d="M96 154 C74 142, 72 178, 96 184 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M324 154 C346 142, 348 178, 324 184 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'skull':
      return `
        <path d="M138 78 Q128 54 148 56 Q160 66 168 74" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
        <path d="M150 248 L142 280 M270 248 L278 280" stroke="${strokeColor}" stroke-width="${Math.max(5, sw - 1)}" stroke-linecap="round"/>`;
    case 'robot':
      return `
        <rect x="74" y="138" width="24" height="58" rx="9" fill="${isCutout ? '#FFFFFF' : '#334155'}" stroke="${strokeColor}" stroke-width="${sw}"/>
        <rect x="322" y="138" width="24" height="58" rx="9" fill="${isCutout ? '#FFFFFF' : '#334155'}" stroke="${strokeColor}" stroke-width="${sw}"/>
        <path d="M210 76 L210 38" stroke="${strokeColor}" stroke-width="${Math.max(6, sw)}" stroke-linecap="round"/>
        <circle cx="210" cy="32" r="11" fill="${isCutout ? '#FFFFFF' : '#38BDF8'}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}"/>`;
    case 'hoodie':
      return `
        <path d="M86 184 C80 82, 140 40, 210 40 C280 40, 340 82, 334 184 C336 244, 300 274, 270 276 L150 276 C120 274, 84 244, 86 184 Z" fill="${isCutout ? '#FFFFFF' : '#181C26'}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${isCutout ? '' : `<path d="M174 268 Q170 288 168 304 M246 268 Q250 288 252 304" stroke="#FF5A1F" stroke-width="5.5" stroke-linecap="round"/><circle cx="168" cy="306" r="5" fill="#FFFFFF"/><circle cx="252" cy="306" r="5" fill="#FFFFFF"/>`}`;
    case 'crest':
      return `
        <path d="M168 92 Q178 34 194 42 Q202 58 208 66 Q224 20 238 30 Q248 54 248 92 Z" fill="${isCutout ? '#FFFFFF' : '#FF5A1F'}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'bun':
      return `
        <path d="M128 116 C92 78, 82 42, 104 36 C126 32, 148 64, 160 92 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M292 116 C338 84, 356 76, 346 102 C336 122, 308 128, 284 126 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'helmet':
      return `
        <path d="M88 180 C86 78, 140 40, 210 40 C280 40, 334 78, 332 180 Z" fill="${isCutout ? '#FFFFFF' : '#1E293B'}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        ${isCutout ? '' : `<path d="M144 58 L276 58 Q264 42 250 42 L170 42 Q156 42 144 58 Z" fill="#FF5A1F" stroke="${strokeColor}" stroke-width="4.5" stroke-linejoin="round"/><path d="M132 102 Q210 86 288 102" fill="none" stroke="#38BDF8" stroke-opacity="0.45" stroke-width="5" stroke-linecap="round"/>`}`;
    default: // spikes
      return `
        <path d="M132 98 Q114 48 128 44 Q152 60 166 76 Q192 24 206 26 Q220 52 232 76 Q268 32 280 42 Q288 64 284 98 Z" fill="${fillUrl}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
}

const TORSO_CLASSIC_PATH =
  'M162 248 C152 268, 144 304, 146 334 C148 364, 162 376, 182 376 C198 376, 202 356, 204 344 C208 344, 212 344, 216 344 C218 356, 222 376, 238 376 C258 376, 272 364, 274 334 C276 304, 268 268, 258 248 Z';

const TORSO_SIT_PATH =
  'M160 248 C144 274, 134 316, 144 346 C154 374, 266 374, 276 346 C286 316, 276 274, 260 248 Z';

function getTorsoPath(poseId: string): string {
  return poseId === 'sit' ? TORSO_SIT_PATH : TORSO_CLASSIC_PATH;
}

function renderBodyAndPose(
  poseId: string,
  torsoFill: string,
  armFill: string,
  palette: ChibiPalette,
  strokeColor: string,
  sw: number,
  isCutout: boolean
): string {
  const torso = `<path d="${getTorsoPath(poseId)}" fill="${torsoFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  const depthShading = isCutout
    ? ''
    : `
      <g clip-path="url(#torsoClip)">
        <path d="M138 332 Q210 356 282 332 L282 386 L138 386 Z" fill="#000000" fill-opacity="0.16"/>
        <ellipse cx="182" cy="364" rx="14" ry="5" fill="${palette.highlight}" fill-opacity="0.28"/>
        <ellipse cx="238" cy="364" rx="14" ry="5" fill="${palette.highlight}" fill-opacity="0.28"/>
        <ellipse cx="186" cy="294" rx="26" ry="18" transform="rotate(-14 186 294)" fill="#FFFFFF" fill-opacity="0.14"/>
      </g>`;

  const armContactShadows = isCutout
    ? ''
    : poseId === 'crossed'
      ? `<path d="M150 288 Q210 326 270 288 Q266 318 210 322 Q154 318 150 288 Z" fill="#000000" fill-opacity="0.22"/>`
      : poseId === 'wave'
        ? `<path d="M254 276 Q272 296 266 320" fill="none" stroke="#000000" stroke-opacity="0.2" stroke-width="10" stroke-linecap="round"/>`
        : '';

  let arms = '';
  if (poseId === 'crossed') {
    arms = `
      <path d="M162 264 C132 274, 128 302, 148 312 C168 322, 198 312, 212 302 C194 294, 174 286, 166 272" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M258 264 C288 274, 292 302, 272 312 C252 322, 222 312, 208 302 C226 294, 246 286, 254 272" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (poseId === 'wave') {
    arms = `
      <path d="M160 272 C132 268, 114 248, 114 226 C114 210, 134 206, 142 222 C148 236, 154 248, 164 256" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M258 266 C288 278, 298 304, 286 320 C274 334, 256 322, 256 304" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (poseId === 'hero') {
    arms = `
      <path d="M160 264 C122 270, 118 304, 144 316 C158 322, 164 308, 152 298 C142 292, 144 282, 160 280" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M260 264 C298 270, 302 304, 276 316 C262 322, 256 308, 268 298 C278 292, 276 282, 260 280" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (poseId === 'peace') {
    arms = `
      <path d="M162 266 C132 278, 122 304, 134 320 C146 334, 164 322, 164 304" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M258 270 C288 264, 308 242, 308 220 C308 206, 290 206, 286 222 C282 236, 272 248, 256 256" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      ${isCutout ? '' : `<path d="M294 210 L288 190 M302 210 L312 190" stroke="${strokeColor}" stroke-width="5.5" stroke-linecap="round"/>`}`;
  } else if (poseId === 'sit') {
    arms = `
      <path d="M156 268 C134 280, 130 306, 146 316" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M264 268 C286 280, 290 306, 274 316" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="164" cy="354" rx="28" ry="20" transform="rotate(-14 164 354)" fill="${isCutout ? '#FFFFFF' : '#1E293B'}" stroke="${strokeColor}" stroke-width="${sw}"/>
      <ellipse cx="256" cy="354" rx="28" ry="20" transform="rotate(14 256 354)" fill="${isCutout ? '#FFFFFF' : '#1E293B'}" stroke="${strokeColor}" stroke-width="${sw}"/>
      ${isCutout ? '' : `<ellipse cx="164" cy="355" rx="14" ry="9" transform="rotate(-14 164 355)" fill="${palette.highlight}" fill-opacity="0.4"/><ellipse cx="256" cy="355" rx="14" ry="9" transform="rotate(14 256 355)" fill="${palette.highlight}" fill-opacity="0.4"/>`}`;
  } else {
    // street
    arms = `
      <path d="M162 266 C132 278, 122 304, 134 320 C146 334, 164 322, 164 304" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M258 266 C288 278, 298 304, 286 320 C274 334, 256 322, 256 304" fill="${armFill}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  return `${torso}${depthShading}${armContactShadows}${arms}`;
}

function renderDetailedEye(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tiltDeg: number,
  irisTop: string,
  irisBot: string,
  gradId: string,
  strokeColor: string,
  darkSclera = false,
  starPupil = false
): string {
  const sclera = darkSclera ? '#090D16' : '#FFFFFF';
  const offsetX = tiltDeg > 0 ? -3 : 3;
  const starMarkup = starPupil
    ? `<path d="M${offsetX} -8 L${offsetX + 3.5} -1 L${offsetX + 10} 2 L${offsetX + 3.5} 5 L${offsetX} 12 L${offsetX - 3.5} 5 L${offsetX - 10} 2 L${offsetX - 3.5} -1 Z" fill="#FEF08A" stroke="#06080D" stroke-width="1.5"/>`
    : `<circle cx="${offsetX}" cy="4" r="${Math.round(rx * 0.31)}" fill="#06080D"/>`;

  return `
    <g transform="translate(${cx}, ${cy}) rotate(${tiltDeg})">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${irisTop}"/>
          <stop offset="100%" stop-color="${irisBot}"/>
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${sclera}" stroke="${strokeColor}" stroke-width="5.5"/>
      <path d="M-${rx - 2} -4 A${rx} ${ry} 0 0 1 ${rx - 2} -4 Q0 -14 -${rx - 2} -4 Z" fill="#0F172A" fill-opacity="0.16"/>
      <circle cx="${offsetX}" cy="3" r="${Math.round(rx * 0.62)}" fill="url(#${gradId})" stroke="${strokeColor}" stroke-width="2.5"/>
      ${starMarkup}
      <ellipse cx="${offsetX - 8}" cy="-7" rx="7.5" ry="5.5" transform="rotate(-24)" fill="#FFFFFF"/>
      <circle cx="${offsetX + 8}" cy="11" r="3.4" fill="#FFFFFF"/>
      <path d="M-${rx - 1} -8 Q0 -${ry + 6} ${rx - 1} -8" fill="none" stroke="${strokeColor}" stroke-width="7" stroke-linecap="round"/>
    </g>`;
}

function buildSpiralPath(mirror: boolean): string {
  const pts: string[] = [];
  const maxTheta = Math.PI * 5.6;
  const step = 0.25;
  for (let t = 0; t <= maxTheta; t += step) {
    const r = 1.62 * t;
    const x = (mirror ? -1 : 1) * r * Math.cos(t);
    const y = r * Math.sin(t);
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

const HYPNOS_LEFT_PATH = buildSpiralPath(false);
const HYPNOS_RIGHT_PATH = buildSpiralPath(true);

function renderEyes(eyeId: string, strokeColor: string): string {
  switch (eyeId) {
    case 'angry':
      return `
        ${renderDetailedEye(158, 174, 34, 32, 10, '#4ADE80', '#15803D', 'irL', strokeColor)}
        ${renderDetailedEye(262, 174, 34, 32, -10, '#4ADE80', '#15803D', 'irR', strokeColor)}
        <path d="M118 134 L196 162" stroke="${strokeColor}" stroke-width="9" stroke-linecap="round"/>
        <path d="M302 134 L224 162" stroke="${strokeColor}" stroke-width="9" stroke-linecap="round"/>`;
    case 'cool':
      return `
        ${renderDetailedEye(158, 176, 33, 28, -4, '#38BDF8', '#0369A1', 'irL', strokeColor)}
        ${renderDetailedEye(262, 176, 33, 28, 4, '#38BDF8', '#0369A1', 'irR', strokeColor)}
        <path d="M122 164 Q158 174 194 164 L194 140 L122 140 Z" fill="#0F172A" fill-opacity="0.22"/>
        <path d="M226 164 Q262 174 298 164 L298 140 L226 140 Z" fill="#0F172A" fill-opacity="0.22"/>
        <path d="M122 164 Q158 174 194 164" fill="none" stroke="${strokeColor}" stroke-width="7" stroke-linecap="round"/>
        <path d="M226 164 Q262 174 298 164" fill="none" stroke="${strokeColor}" stroke-width="7" stroke-linecap="round"/>`;
    case 'fierce-red':
      return `
        ${renderDetailedEye(158, 174, 35, 34, 8, '#FB7185', '#B91C1C', 'irL', strokeColor, true)}
        ${renderDetailedEye(262, 174, 35, 34, -8, '#FB7185', '#B91C1C', 'irR', strokeColor, true)}`;
    case 'hetero':
      return `
        ${renderDetailedEye(158, 174, 34, 34, -6, '#FDE047', '#D97706', 'irL', strokeColor)}
        ${renderDetailedEye(262, 174, 34, 34, 6, '#7DD3FC', '#0284C7', 'irR', strokeColor)}`;
    case 'goggles':
      return `
        <path d="M100 174 L118 174 M302 174 L320 174" stroke="${strokeColor}" stroke-width="10"/>
        <rect x="112" y="138" width="196" height="68" rx="28" fill="#0F172A" stroke="${strokeColor}" stroke-width="6.5"/>
        <rect x="124" y="148" width="78" height="48" rx="18" fill="url(#goggleGrad)"/>
        <rect x="218" y="148" width="78" height="48" rx="18" fill="url(#goggleGrad)"/>
        <defs>
          <linearGradient id="goggleGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE047"/>
            <stop offset="50%" stop-color="#FF5A1F"/>
            <stop offset="100%" stop-color="#9F1239"/>
          </linearGradient>
        </defs>
        <path d="M134 158 L162 186 M156 154 L180 178" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M228 158 L256 186 M250 154 L274 178" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="5.5" stroke-linecap="round"/>`;
    case 'wink':
      return `
        ${renderDetailedEye(158, 174, 35, 34, -5, '#FB923C', '#C2410C', 'irL', strokeColor)}
        <path d="M230 178 Q262 150 294 178" fill="none" stroke="${strokeColor}" stroke-width="8" stroke-linecap="round"/>
        <path d="M286 174 L298 164" stroke="${strokeColor}" stroke-width="5.5" stroke-linecap="round"/>`;
    case 'emerald-glow':
      return `
        ${renderDetailedEye(158, 174, 35, 34, -6, '#6EE7B7', '#059669', 'irL', strokeColor, true)}
        ${renderDetailedEye(262, 174, 35, 34, 6, '#6EE7B7', '#059669', 'irR', strokeColor, true)}`;
    case 'star-anime':
      return `
        ${renderDetailedEye(158, 174, 36, 36, -6, '#C084FC', '#6D28D9', 'irL', strokeColor, false, true)}
        ${renderDetailedEye(262, 174, 36, 36, 6, '#C084FC', '#6D28D9', 'irR', strokeColor, false, true)}`;
    case 'cyber-visor':
      return `
        <path d="M112 146 L308 146 C318 146, 320 158, 316 174 L298 196 C290 204, 248 206, 224 188 L210 178 L196 188 C172 206, 130 204, 122 196 L104 174 C100 158, 102 146, 112 146 Z" fill="#090D16" stroke="${strokeColor}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M124 166 L190 166 M230 166 L296 166" stroke="#22D3EE" stroke-width="7" stroke-linecap="round"/>
        <path d="M128 153 L174 153 M246 153 L284 153" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="3.5" stroke-linecap="round"/>`;
    case 'hypno':
      return `
        <defs>
          <clipPath id="hypnoClipL"><circle cx="0" cy="0" r="31"/></clipPath>
          <clipPath id="hypnoClipR"><circle cx="0" cy="0" r="31"/></clipPath>
        </defs>
        <g transform="translate(158, 174)">
          <circle cx="0" cy="0" r="34" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="5.5"/>
          <path d="${HYPNOS_LEFT_PATH}" clip-path="url(#hypnoClipL)" fill="none" stroke="${strokeColor}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="0" cy="0" r="3.5" fill="${strokeColor}"/>
        </g>
        <g transform="translate(262, 174)">
          <circle cx="0" cy="0" r="34" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="5.5"/>
          <path d="${HYPNOS_RIGHT_PATH}" clip-path="url(#hypnoClipR)" fill="none" stroke="${strokeColor}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="0" cy="0" r="3.5" fill="${strokeColor}"/>
        </g>`;
    case 'x-punk':
      return `
        ${renderDetailedEye(158, 174, 34, 34, -4, '#38BDF8', '#0284C7', 'irL', strokeColor)}
        <path d="M226 164 L322 140 M284 196 L316 210" stroke="${strokeColor}" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="262" cy="174" r="32" fill="#1E293B" stroke="${strokeColor}" stroke-width="5.5"/>
        <path d="M248 160 L276 188 M276 160 L248 188" stroke="#FF5A1F" stroke-width="7.5" stroke-linecap="round"/>`;
    default: // big-amber
      return `
        ${renderDetailedEye(158, 174, 36, 36, -7, '#FDE047', '#D97706', 'irL', strokeColor)}
        ${renderDetailedEye(262, 174, 36, 36, 7, '#FDE047', '#D97706', 'irR', strokeColor)}`;
  }
}

function renderNose(headId: string, strokeColor: string): string {
  if (headId === 'rooster') {
    return `<path d="M192 204 L210 194 L228 204 L210 228 Z" fill="#F59E0B" stroke="${strokeColor}" stroke-width="4.5" stroke-linejoin="round"/>`;
  }
  if (headId === 'frog') {
    return `<circle cx="196" cy="198" r="3.8" fill="${strokeColor}"/><circle cx="224" cy="198" r="3.8" fill="${strokeColor}"/>`;
  }
  if (headId === 'skull') {
    return `<path d="M210 194 L222 214 L198 214 Z" fill="${strokeColor}" stroke-linejoin="round"/>`;
  }
  if (headId === 'cat' || headId === 'bear' || headId === 'bun' || headId === 'fox' || headId === 'wolf' || headId === 'mouse') {
    return `<path d="M202 204 Q210 200 218 204 Q214 214 210 215 Q206 214 202 204 Z" fill="${strokeColor}"/>`;
  }
  return '';
}

function renderMouth(mouthId: string, headId: string, strokeColor: string): string {
  if (headId === 'rooster' && mouthId !== 'bandana' && mouthId !== 'bubblegum') {
    return `<path d="M188 232 Q210 244 232 232" fill="none" stroke="${strokeColor}" stroke-width="5" stroke-linecap="round"/>`;
  }

  switch (mouthId) {
    case 'shark':
      return `
        <path d="M132 220 Q210 258 288 220 Q274 256 210 258 Q146 256 132 220 Z" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M150 229 L164 249 L178 234 L194 253 L210 235 L226 253 L242 234 L256 249 L270 229" fill="none" stroke="${strokeColor}" stroke-width="3.8" stroke-linejoin="round"/>`;
    case 'grin':
      return `
        <path d="M140 218 Q210 266 280 218 Q272 260 210 262 Q148 260 140 218 Z" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="5.5" stroke-linejoin="round"/>
        <line x1="176" y1="226" x2="176" y2="256" stroke="${strokeColor}" stroke-width="3.2"/>
        <line x1="210" y1="230" x2="210" y2="260" stroke="${strokeColor}" stroke-width="3.2"/>
        <line x1="244" y1="226" x2="244" y2="256" stroke="${strokeColor}" stroke-width="3.2"/>`;
    case 'blep':
      return `
        <path d="M168 226 Q210 246 252 226" fill="none" stroke="${strokeColor}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M196 234 C196 260, 224 260, 224 234 Z" fill="#FB7185" stroke="${strokeColor}" stroke-width="4.5"/>
        <line x1="210" y1="236" x2="210" y2="249" stroke="#9F1239" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'smirk':
      return `
        <path d="M166 230 Q218 244 262 218" fill="none" stroke="${strokeColor}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M236 227 L245 247 L253 222 Z" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="3.5" stroke-linejoin="round"/>`;
    case 'bandana':
      return `
        <path d="M108 206 Q210 226 312 206 L296 264 Q210 282 124 264 Z" fill="#0F172A" stroke="${strokeColor}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M126 218 Q210 234 294 218" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="2.5"/>
        <text x="210" y="249" text-anchor="middle" fill="#FF5A1F" font-family="ui-monospace, monospace" font-size="22" font-weight="900" letter-spacing="2.5">DO GRAU</text>`;
    case 'fangs':
      return `
        <path d="M164 224 Q210 248 256 224" fill="none" stroke="${strokeColor}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M174 229 L183 249 L191 232 Z" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M229 232 L237 249 L246 229 Z" fill="#FFFFFF" stroke="${strokeColor}" stroke-width="3.5" stroke-linejoin="round"/>`;
    case 'cat-three':
      return `
        <path d="M178 226 Q194 242 210 224 Q226 242 242 226" fill="none" stroke="${strokeColor}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M112 206 L136 210 M110 220 L134 220 M308 206 L284 210 M310 220 L286 220" stroke="${strokeColor}" stroke-width="3.8" stroke-linecap="round"/>`;
    case 'shock':
      return `
        <ellipse cx="210" cy="236" rx="16" ry="20" fill="#9F1239" stroke="${strokeColor}" stroke-width="5.5"/>
        <ellipse cx="210" cy="244" rx="10" ry="7" fill="#FB7185"/>`;
    case 'bubblegum':
      return `
        <path d="M180 230 Q210 238 232 230" fill="none" stroke="${strokeColor}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="236" cy="244" r="24" fill="#F472B6" fill-opacity="0.92" stroke="${strokeColor}" stroke-width="4.5"/>
        <ellipse cx="228" cy="234" rx="8" ry="5" transform="rotate(-25 228 234)" fill="#FFFFFF" fill-opacity="0.75"/>`;
    default: // serious
      return `
        <path d="M174 234 Q210 224 246 234" fill="none" stroke="${strokeColor}" stroke-width="6" stroke-linecap="round"/>`;
  }
}

function renderPatternDetails(patternId: string, palette: ChibiPalette): string {
  switch (patternId) {
    case 'tiger':
      return `
        <path d="M188 82 L196 114 L204 82 M206 82 L214 118 L222 82 M224 82 L232 110 L240 82" fill="none" stroke="${palette.shade}" stroke-width="6" stroke-linecap="round"/>
        <path d="M166 306 L196 310 M254 306 L224 310" stroke="${palette.shade}" stroke-width="6" stroke-linecap="round"/>`;
    case 'spots':
      return `
        <circle cx="146" cy="122" r="11" fill="${palette.shade}" fill-opacity="0.7"/>
        <circle cx="276" cy="128" r="9" fill="${palette.shade}" fill-opacity="0.7"/>
        <circle cx="186" cy="318" r="11" fill="${palette.shade}" fill-opacity="0.65"/>`;
    case 'stitches':
      return `
        <path d="M210 86 L210 130 M198 102 L222 102 M198 118 L222 118" stroke="#090D16" stroke-width="4" stroke-linecap="round"/>
        <path d="M210 274 L210 340 M198 294 L222 294 M198 318 L222 318" stroke="#090D16" stroke-width="4" stroke-linecap="round"/>`;
    case 'belly':
      return `
        <ellipse cx="210" cy="312" rx="34" ry="32" fill="${palette.belly}" fill-opacity="0.92"/>`;
    case 'street':
      return `
        <path d="M160 272 L260 272 L266 346 L154 346 Z" fill="#111827" stroke="#090D16" stroke-width="5" stroke-linejoin="round"/>
        <text x="210" y="316" text-anchor="middle" fill="#FF5A1F" font-family="system-ui, sans-serif" font-size="16" font-weight="900">NICO</text>`;
    case 'biker-jacket':
      return `
        <path d="M158 268 L262 268 L268 348 L152 348 Z" fill="#0F172A" stroke="#090D16" stroke-width="5" stroke-linejoin="round"/>
        <path d="M210 268 L210 348 M182 270 L204 298 M238 270 L216 298" stroke="#E2E8F0" stroke-width="4" stroke-linecap="round"/>
        <circle cx="228" cy="314" r="4" fill="#FACC15"/>`;
    case 'racing-jersey':
      return `
        <path d="M160 270 L260 270 L266 346 L154 346 Z" fill="#FFFFFF" stroke="#090D16" stroke-width="5" stroke-linejoin="round"/>
        <path d="M168 270 L168 346 M252 270 L252 346" stroke="${palette.base}" stroke-width="9"/>
        <text x="210" y="320" text-anchor="middle" fill="#090D16" font-family="ui-monospace, monospace" font-size="24" font-weight="900">99</text>`;
    case 'camo-urban':
      return `
        <path d="M158 286 Q180 274 196 292 Q186 312 162 308 Z" fill="${palette.shade}" fill-opacity="0.72"/>
        <path d="M222 304 Q246 292 262 316 Q244 334 218 326 Z" fill="${palette.highlight}" fill-opacity="0.45"/>
        <path d="M180 102 Q204 90 218 110 Q196 120 176 112 Z" fill="${palette.shade}" fill-opacity="0.55"/>`;
    case 'cyber-circuits':
      return `
        <path d="M178 286 L194 286 L204 304 L228 304" fill="none" stroke="#22D3EE" stroke-width="4" stroke-linecap="round"/>
        <circle cx="178" cy="286" r="4" fill="#22D3EE"/>
        <circle cx="228" cy="304" r="4" fill="#22D3EE"/>
        <path d="M254 114 L274 114 L286 128" fill="none" stroke="#22D3EE" stroke-width="3.5" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

function renderAccessoryBack(
  accId: string,
  palette: ChibiPalette,
  strokeColor: string,
  sw: number,
  isCutout: boolean
): string {
  const f = (hex: string) => (isCutout ? '#FFFFFF' : hex);
  switch (accId) {
    case 'tail':
      return `<path d="M164 334 Q98 332 106 274 Q112 248 134 256 Q128 298 164 316 Z" fill="${f(palette.base)}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'sparks':
      return `
        <path d="M84 214 L112 198 L100 228 L124 224 L94 252 Z" fill="${f('#FACC15')}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
        <path d="M336 214 L308 198 L320 228 L296 224 L326 252 Z" fill="${f('#FACC15')}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>`;
    case 'wings':
      return `
        <path d="M158 286 Q88 242 98 294 Q108 320 158 312 Z" fill="${f('#1E293B')}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M262 286 Q332 242 322 294 Q312 320 262 312 Z" fill="${f('#1E293B')}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'scarf':
      return `<path d="M174 260 Q114 274 86 308 Q108 324 146 296 Z" fill="${f('#EF4444')}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    case 'flame-aura':
      return `
        <path d="M126 368 Q104 328 128 302 Q132 324 148 314 Q148 344 166 368 Z" fill="${f('#FF5A1F')}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>
        <path d="M294 368 Q316 328 292 302 Q288 324 272 314 Q272 344 254 368 Z" fill="${f('#FF5A1F')}" stroke="${strokeColor}" stroke-width="${Math.max(4, sw - 2)}" stroke-linejoin="round"/>`;
    case 'jetpack':
      return `
        <rect x="112" y="252" width="32" height="58" rx="10" fill="${f('#475569')}" stroke="${strokeColor}" stroke-width="${sw}"/>
        <rect x="276" y="252" width="32" height="58" rx="10" fill="${f('#475569')}" stroke="${strokeColor}" stroke-width="${sw}"/>
        ${isCutout ? '' : `<path d="M120 312 L128 334 L136 312 Z M284 312 L292 334 L300 312 Z" fill="#FACC15"/>`}`;
    default:
      return '';
  }
}

function renderAccessoryFront(accId: string, strokeColor: string): string {
  switch (accId) {
    case 'chain':
      return `
        <path d="M174 266 Q210 298 246 266" fill="none" stroke="#FBBF24" stroke-width="8" stroke-linecap="round"/>
        <circle cx="210" cy="290" r="11" fill="#FDE047" stroke="${strokeColor}" stroke-width="3.5"/>`;
    case 'crown':
      return `
        <g transform="translate(174, 18)">
          <path d="M4 38 L0 10 L20 24 L36 2 L52 24 L72 10 L68 38 Z" fill="#FBBF24" stroke="${strokeColor}" stroke-width="5" stroke-linejoin="round"/>
          <circle cx="36" cy="24" r="4" fill="#EF4444"/>
        </g>`;
    case 'bag':
      return `
        <line x1="176" y1="264" x2="254" y2="330" stroke="${strokeColor}" stroke-width="5.5"/>
        <rect x="242" y="302" width="40" height="34" rx="9" fill="#92400E" stroke="${strokeColor}" stroke-width="4.5"/>
        <path d="M242 313 L282 313" stroke="#FDE68A" stroke-width="3.5"/>`;
    case 'ticket':
      return `
        <g transform="translate(260, 286) rotate(14)">
          <rect width="50" height="30" rx="6" fill="#FBBF24" stroke="${strokeColor}" stroke-width="4"/>
          <text x="25" y="21" text-anchor="middle" fill="#090D16" font-family="ui-monospace, monospace" font-size="14" font-weight="900">#ND</text>
        </g>`;
    case 'headphones':
      return `
        <path d="M90 156 C90 66, 330 66, 330 156" fill="none" stroke="${strokeColor}" stroke-width="11" stroke-linecap="round"/>
        <path d="M90 156 C90 66, 330 66, 330 156" fill="none" stroke="#FF5A1F" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="74" y="142" width="24" height="50" rx="11" fill="#0F172A" stroke="${strokeColor}" stroke-width="4.5"/>
        <rect x="322" y="142" width="24" height="50" rx="11" fill="#0F172A" stroke="${strokeColor}" stroke-width="4.5"/>`;
    case 'cap-back':
      return `
        <path d="M132 98 C144 50, 276 50, 288 98 Z" fill="#1E293B" stroke="${strokeColor}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M260 88 L334 94 C338 104, 326 112, 270 106 Z" fill="#FF5A1F" stroke="${strokeColor}" stroke-width="4.5" stroke-linejoin="round"/>`;
    case 'halo':
      return `
        <ellipse cx="210" cy="40" rx="54" ry="12" fill="none" stroke="${strokeColor}" stroke-width="9"/>
        <ellipse cx="210" cy="40" rx="54" ry="12" fill="none" stroke="#FDE047" stroke-width="4.5"/>`;
    case 'scarf':
      return `
        <path d="M162 254 Q210 278 258 254 L250 276 Q210 296 170 276 Z" fill="#EF4444" stroke="${strokeColor}" stroke-width="4.5" stroke-linejoin="round"/>`;
    case 'sunglasses-top':
      return `
        <g transform="translate(132, 96)">
          <rect x="0" y="0" width="66" height="28" rx="9" fill="#090D16" stroke="${strokeColor}" stroke-width="4"/>
          <rect x="90" y="0" width="66" height="28" rx="9" fill="#090D16" stroke="${strokeColor}" stroke-width="4"/>
          <line x1="66" y1="12" x2="90" y2="12" stroke="${strokeColor}" stroke-width="5"/>
          <path d="M12 8 L26 20 M102 8 L116 20" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
        </g>`;
    default:
      return '';
  }
}

/**
 * Construye el personaje Chibi Sticker SVG (viewBox 0 0 420 420)
 * con 16 especies/siluetas, sombreado 2.5D cel-shaded, troquelado blanco y sombra flotante.
 */
export function buildChibiCharacterSvg(traits: ChibiTraits): string {
  const { head, pose, palette, pattern, eyes, mouth, accessory } = traits;
  const ink = '#090D16';
  const headPath = getHeadSilhouettePath(head.id);
  const torsoPath = getTorsoPath(pose.id);

  const defs = `
    <defs>
      <radialGradient id="chibiBodyGrad" cx="32%" cy="24%" r="76%">
        <stop offset="0%" stop-color="${palette.highlight}"/>
        <stop offset="50%" stop-color="${palette.base}"/>
        <stop offset="100%" stop-color="${palette.shade}"/>
      </radialGradient>
      <radialGradient id="chibiTorsoGrad" cx="36%" cy="30%" r="74%">
        <stop offset="0%" stop-color="${palette.highlight}"/>
        <stop offset="48%" stop-color="${palette.base}"/>
        <stop offset="100%" stop-color="${palette.shade}"/>
      </radialGradient>
      <radialGradient id="chibiArmGrad" cx="35%" cy="25%" r="75%">
        <stop offset="0%" stop-color="${palette.highlight}"/>
        <stop offset="55%" stop-color="${palette.base}"/>
        <stop offset="100%" stop-color="${palette.shade}"/>
      </radialGradient>
      <clipPath id="headClip">
        <path d="${headPath}"/>
      </clipPath>
      <clipPath id="torsoClip">
        <path d="${torsoPath}"/>
      </clipPath>
    </defs>`;

  const silhouetteLayer = (strokeCol: string, sw: number, isCutout: boolean) => {
    const headFill = isCutout ? '#FFFFFF' : 'url(#chibiBodyGrad)';
    const torsoFill = isCutout ? '#FFFFFF' : 'url(#chibiTorsoGrad)';
    const armFill = isCutout ? '#FFFFFF' : 'url(#chibiArmGrad)';
    return `
      ${renderAccessoryBack(accessory.id, palette, strokeCol, sw, isCutout)}
      ${renderBodyAndPose(pose.id, torsoFill, armFill, palette, strokeCol, sw, isCutout)}
      ${renderHeadExtensions(head.id, headFill, palette.earInner, palette, strokeCol, sw, isCutout)}
      <path d="${headPath}" fill="${headFill}" stroke="${strokeCol}" stroke-width="${sw}" stroke-linejoin="round"/>
    `;
  };

  return `
    ${defs}
    <!-- Sombra proyectada suave debajo de los pies -->
    <ellipse cx="210" cy="382" rx="76" ry="15" fill="#000000" fill-opacity="0.5"/>
    <!-- Sombra sutil del troquelado -->
    <g transform="translate(0, 8)" opacity="0.28">
      ${silhouetteLayer('#000000', 28, true)}
    </g>
    <!-- Borde blanco grueso troquelado de sticker fisico -->
    <g>
      ${silhouetteLayer('#FFFFFF', 26, true)}
    </g>
    <!-- Personaje ilustrado cel-shaded 3D -->
    <g>
      ${silhouetteLayer(ink, 6.8, false)}
      <!-- Sombra curva profunda proyectada por la cabeza sobre el torso -->
      <path d="M158 250 Q210 286 262 250 L264 274 Q210 302 156 274 Z" fill="#000000" fill-opacity="0.28"/>
      <!-- Sombra lateral + rim light + brillo especular dentro de la cabeza -->
      <g clip-path="url(#headClip)">
        <path d="M276 76 A116 98 0 0 1 258 272 A92 86 0 0 0 276 76 Z" fill="#000000" fill-opacity="0.2"/>
        <path d="M110 218 Q210 274 310 218" fill="none" stroke="${palette.highlight}" stroke-opacity="0.32" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="160" cy="106" rx="46" ry="19" transform="rotate(-18 160 106)" fill="#FFFFFF" fill-opacity="0.25"/>
      </g>
      ${renderPatternDetails(pattern.id, palette)}
      <!-- Chapitas suaves redondeadas en mejillas -->
      <ellipse cx="122" cy="206" rx="14" ry="8" fill="#FB7185" fill-opacity="0.26"/>
      <ellipse cx="298" cy="206" rx="14" ry="8" fill="#FB7185" fill-opacity="0.26"/>
      ${renderEyes(eyes.id, ink)}
      ${renderNose(head.id, ink)}
      ${renderMouth(mouth.id, head.id, ink)}
      ${renderAccessoryFront(accessory.id, ink)}
    </g>
  `;
}
