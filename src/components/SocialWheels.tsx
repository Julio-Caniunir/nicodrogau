import { SOCIAL_LINKS, type SocialLinkItem } from '@/lib/legal';

const TREAD_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
const SPOKE_ANGLES = [0, 60, 120, 180, 240, 300];
const ROTOR_HOLE_ANGLES = [30, 90, 150, 210, 270, 330];

const BRAND_THEME: Record<
  SocialLinkItem['id'],
  {
    ringColor: string;
    glowClass: string;
    hoverTextClass: string;
    rimStroke: string;
    labelColor: string;
  }
> = {
  instagram: {
    ringColor: '#FF5A1F',
    glowClass: 'hover:drop-shadow-[0_0_14px_rgba(255,90,31,0.55)]',
    hoverTextClass: 'group-hover:text-[#FF7A45]',
    rimStroke: 'group-hover:stroke-[#FF5A1F]',
    labelColor: 'text-[#F4F6FA]',
  },
  facebook: {
    ringColor: '#1877F2',
    glowClass: 'hover:drop-shadow-[0_0_14px_rgba(24,119,242,0.55)]',
    hoverTextClass: 'group-hover:text-[#5DA4FF]',
    rimStroke: 'group-hover:stroke-[#3B82F6]',
    labelColor: 'text-[#F4F6FA]',
  },
  tiktok: {
    ringColor: '#25F4EE',
    glowClass: 'hover:drop-shadow-[0_0_14px_rgba(37,244,238,0.5)]',
    hoverTextClass: 'group-hover:text-[#25F4EE]',
    rimStroke: 'group-hover:stroke-[#25F4EE]',
    labelColor: 'text-[#F4F6FA]',
  },
};

function BrandGlyph({ id }: { id: SocialLinkItem['id'] }) {
  if (id === 'instagram') {
    return (
      <g>
        <defs>
          <linearGradient id="ig-hub-grad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#FEDA75" />
            <stop offset="35%" stopColor="#FA7E1E" />
            <stop offset="65%" stopColor="#D62976" />
            <stop offset="100%" stopColor="#962FBF" />
          </linearGradient>
        </defs>
        <rect
          x="23.5"
          y="23.5"
          width="17"
          height="17"
          rx="5"
          fill="none"
          stroke="url(#ig-hub-grad)"
          strokeWidth="2.4"
        />
        <circle cx="32" cy="32" r="4.1" fill="none" stroke="url(#ig-hub-grad)" strokeWidth="2.3" />
        <circle cx="36.8" cy="27.2" r="1.2" fill="#FA7E1E" />
      </g>
    );
  }

  if (id === 'facebook') {
    return (
      <path
        d="M34.2 42v-8.8h2.9l.5-3.4h-3.4v-2.2c0-1 .3-1.7 1.7-1.7h1.8v-3c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.5h-2.9v3.4h2.9V42h3.5Z"
        fill="#3B82F6"
        className="transition-colors duration-200 group-hover:fill-[#60A5FA]"
      />
    );
  }

  return (
    <g>
      <path
        d="M36.3 23.2c.6 1.5 1.9 2.6 3.6 2.8v3c-1.3 0-2.6-.4-3.6-1.1v5.9c0 3.3-2.7 6-6 6-1.2 0-2.3-.3-3.2-.9 1.6 1.5 4.2 1.6 6 .1 1.4-1.1 2.2-2.8 2.2-4.7v-5.9c1 .7 2.2 1.1 3.6 1.1v-3c-.9-.1-1.8-.5-2.5-1.1-.7-.6-1.2-1.4-1.5-2.2h1.4Z"
        fill="#FE2C55"
        transform="translate(1.2 0.8)"
        opacity="0.95"
      />
      <path
        d="M35.1 22.8c.5 1.5 1.8 2.6 3.5 2.8v2.9c-1.3 0-2.5-.4-3.5-1.1v5.8c0 3.3-2.7 6-6 6s-6-2.7-6-6c0-3.1 2.4-5.7 5.4-6v3.1c-1.3.2-2.3 1.4-2.3 2.8 0 1.6 1.3 2.9 2.9 2.9s2.9-1.3 2.9-2.9V22.8h3.1Z"
        fill="#25F4EE"
        transform="translate(-0.9 -0.6)"
        opacity="0.95"
      />
      <path
        d="M35.1 22.8c.5 1.5 1.8 2.6 3.5 2.8v2.9c-1.3 0-2.5-.4-3.5-1.1v5.8c0 3.3-2.7 6-6 6s-6-2.7-6-6c0-3.1 2.4-5.7 5.4-6v3.1c-1.3.2-2.3 1.4-2.3 2.8 0 1.6 1.3 2.9 2.9 2.9s2.9-1.3 2.9-2.9V22.8h3.1Z"
        fill="#FFFFFF"
      />
    </g>
  );
}

function MotoWheelIcon({ id, size = 48 }: { id: SocialLinkItem['id']; size?: number }) {
  const theme = BRAND_THEME[id];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="block shrink-0"
    >
      {/* Grupo giratorio: neumático con tacos de enduro/stunt + llanta + rayos */}
      <g
        style={{ transformOrigin: '32px 32px' }}
        className="transition-transform duration-700 ease-out group-hover:rotate-[360deg] motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
      >
        {/* Tacos exteriores del neumático */}
        {TREAD_ANGLES.map((angle) => (
          <rect
            key={`tread-${angle}`}
            x="29.4"
            y="1.6"
            width="5.2"
            height="4.6"
            rx="1.2"
            fill="#2B3242"
            stroke="#0F131B"
            strokeWidth="0.6"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}

        {/* Cuerpo del neumático (caucho) */}
        <circle cx="32" cy="32" r="25.5" fill="#11151E" stroke="#2D3546" strokeWidth="1.2" />

        {/* Ranuras laterales / banda de rodadura */}
        <circle
          cx="32"
          cy="32"
          r="22.8"
          fill="none"
          stroke="#252C3A"
          strokeWidth="1.5"
          strokeDasharray="4.5 3.5"
        />

        {/* Aro de llanta anodizado (acento naranja Do Grau -> color red en hover) */}
        <circle
          cx="32"
          cy="32"
          r="19.6"
          fill="none"
          stroke="#FF5A1F"
          strokeWidth="2.1"
          strokeOpacity="0.85"
          className={`transition-colors duration-300 ${theme.rimStroke}`}
        />

        {/* Interior hueco de la llanta */}
        <circle cx="32" cy="32" r="18.2" fill="#07090E" />

        {/* Rayos metálicos de la llanta */}
        {SPOKE_ANGLES.map((angle) => (
          <rect
            key={`spoke-${angle}`}
            x="30.8"
            y="14.2"
            width="2.4"
            height="10.5"
            rx="1"
            fill="#475569"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}

        {/* Disco de freno perforado */}
        <circle cx="32" cy="32" r="15.2" fill="none" stroke="#64748B" strokeWidth="1.1" strokeOpacity="0.65" />
        {ROTOR_HOLE_ANGLES.map((angle) => (
          <circle
            key={`hole-${angle}`}
            cx="32"
            cy="16.9"
            r="0.95"
            fill="#07090E"
            stroke="#94A3B8"
            strokeWidth="0.45"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
      </g>

      {/* Buje central fijo (el logo NO gira, siempre queda legible) */}
      <circle
        cx="32"
        cy="32"
        r="13.2"
        fill="#0B0F17"
        stroke="#334155"
        strokeWidth="1.2"
        className={`transition-colors duration-300 ${theme.rimStroke}`}
      />
      <circle cx="32" cy="32" r="11.6" fill="#0E131D" />

      <BrandGlyph id={id} />
    </svg>
  );
}

export function SocialWheels({
  size = 48,
  showHandles = false,
  className = '',
}: {
  size?: number;
  showHandles?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-3.5 ${className}`}>
      {SOCIAL_LINKS.map((item) => {
        const theme = BRAND_THEME[item.id];
        return (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Seguir a Nico Dograu en ${item.name} (${item.handle})`}
            title={`${item.name} · ${item.handle}`}
            className={`group inline-flex flex-col items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] rounded-full transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 ${theme.glowClass}`}
          >
            <MotoWheelIcon id={item.id} size={size} />
            {showHandles && (
              <span
                className={`text-[10px] font-semibold tracking-wide text-slate-400 transition-colors ${theme.hoverTextClass}`}
              >
                {item.name}
              </span>
            )}
          </a>
        );
      })}
    </div>
  );
}
