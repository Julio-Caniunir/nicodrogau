'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const SESSION_KEY = 'nd_intro_seen';
const TOTAL_MS = 2650;

interface Waypoint {
  t: number; // 0..1 normalized progress of spray phase
  x: number; // normalized 0..1 across logo box
  y: number; // normalized 0..1 across logo box
  spraying: boolean;
}

// Trayectoria zig-zag estilo grafiti cubriendo "NICO", "DOGRAU" y el trazo inferior
const SPRAY_PATH: Waypoint[] = [
  { t: 0.0, x: 0.08, y: 0.25, spraying: true },
  { t: 0.14, x: 0.88, y: 0.19, spraying: true },
  { t: 0.21, x: 0.84, y: 0.36, spraying: true },
  { t: 0.36, x: 0.10, y: 0.42, spraying: true },
  { t: 0.43, x: 0.07, y: 0.57, spraying: true },
  { t: 0.62, x: 0.94, y: 0.54, spraying: true },
  { t: 0.69, x: 0.90, y: 0.72, spraying: true },
  { t: 0.84, x: 0.14, y: 0.74, spraying: true },
  { t: 0.90, x: 0.24, y: 0.87, spraying: true },
  { t: 1.0, x: 0.82, y: 0.86, spraying: true },
];

function samplePath(p: number): { x: number; y: number; vx: number } {
  const clamped = Math.max(0, Math.min(1, p));
  for (let i = 0; i < SPRAY_PATH.length - 1; i += 1) {
    const a = SPRAY_PATH[i];
    const b = SPRAY_PATH[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const local = (clamped - a.t) / (b.t - a.t || 1);
      // Suavizado sutil por segmento
      const ease = local < 0.5 ? 2 * local * local : 1 - Math.pow(-2 * local + 2, 2) / 2;
      return {
        x: a.x + (b.x - a.x) * ease,
        y: a.y + (b.y - a.y) * ease,
        vx: b.x - a.x,
      };
    }
  }
  const last = SPRAY_PATH[SPRAY_PATH.length - 1];
  return { x: last.x, y: last.y, vx: 0 };
}

interface MistParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  decay: number;
  color: string;
  isDrip?: boolean;
}

const PAINT_COLORS = [
  '255,255,255',
  '255,255,255',
  '255,90,31',
  '255,122,69',
  '225,29,72',
];

function SprayCanSvg() {
  return (
    <svg
      viewBox="0 0 96 168"
      className="w-[74px] sm:w-[92px] h-auto drop-shadow-[0_18px_30px_rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nd-can-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#14171F" />
          <stop offset="28%" stopColor="#353B48" />
          <stop offset="52%" stopColor="#1E232D" />
          <stop offset="85%" stopColor="#0E1117" />
          <stop offset="100%" stopColor="#262B36" />
        </linearGradient>
        <linearGradient id="nd-can-accent" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B91C1C" />
          <stop offset="35%" stopColor="#FF5A1F" />
          <stop offset="70%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
        <linearGradient id="nd-can-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="35%" stopColor="#E2E8F0" />
          <stop offset="65%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Boquilla / Cap */}
      <rect x="40" y="6" width="16" height="16" rx="4" fill="#F8FAFC" />
      <rect x="43" y="9" width="10" height="5" rx="2" fill="#0F172A" />
      {/* Orificio spray */}
      <circle cx="48" cy="11.5" r="2.2" fill="#FF5A1F" />
      {/* Cuello metálico */}
      <path d="M24 38 C24 25, 32 22, 48 22 C64 22, 72 25, 72 38 Z" fill="url(#nd-can-metal)" />
      <rect x="20" y="37" width="56" height="7" rx="3" fill="#CBD5E1" />
      {/* Cuerpo de la lata */}
      <rect x="19" y="43" width="58" height="110" rx="6" fill="url(#nd-can-body)" />
      {/* Franja graffiti naranja/roja */}
      <rect x="19" y="68" width="58" height="52" fill="url(#nd-can-accent)" />
      {/* Chorro decorativo sobre la lata */}
      <path
        d="M28 84 L68 78 L63 95 L32 103 Z"
        fill="#0A0D14"
        opacity="0.72"
      />
      <text
        x="48"
        y="97"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="16"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
        letterSpacing="1"
      >
        ND
      </text>
      {/* Brillo lateral metálico */}
      <rect x="27" y="47" width="5" height="100" rx="2.5" fill="#FFFFFF" opacity="0.2" />
      {/* Reborde inferior */}
      <rect x="18" y="151" width="60" height="8" rx="4" fill="url(#nd-can-metal)" />
    </svg>
  );
}

export function GraffitiPreloader() {
  // Inicia invisible en SSR para no bloquear LCP / crawlers; el script inline en <head>
  // activa html.nd-intro-active SOLO la primera vez por sesión (y sin reduced-motion).
  const [active, setActive] = useState(false);
  const [fading, setFading] = useState(false);
  const [settled, setSettled] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoBoxRef = useRef<HTMLDivElement | null>(null);
  const canRef = useRef<HTMLDivElement | null>(null);
  const maskPathRef = useRef<SVGPathElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignorar si sessionStorage está restringido
    }
    document.documentElement.classList.remove('nd-intro-active');
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setFading(true);
    window.setTimeout(() => {
      setActive(false);
    }, 420);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      alreadySeen = true;
    }

    if (alreadySeen || prefersReduced) {
      document.documentElement.classList.remove('nd-intro-active');
      return;
    }

    setActive(true);

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') finishIntro();
    }
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.classList.remove('nd-intro-active');
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [finishIntro]);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    const logoBox = logoBoxRef.current;
    const canEl = canRef.current;
    const maskPath = maskPathRef.current;
    if (!canvas || !logoBox || !canEl || !maskPath) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      finishIntro();
      return;
    }

    // Ajustar canvas a DPR nítido
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resizeCanvas() {
      if (!canvas || !ctx) return;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Longitud del trazo SVG para sincronizar exactamente el reveal con la boquilla
    const totalLen = maskPath.getTotalLength();
    maskPath.style.strokeDasharray = `${totalLen}`;
    maskPath.style.strokeDashoffset = `${totalLen}`;

    // Medir el tamaño real de la lata para alinear la boquilla en móvil y desktop
    const canRect = canEl.getBoundingClientRect();
    const nozzleOffsetX = canRect.width * 0.5;
    const nozzleOffsetY = canRect.height * 0.068;
    canEl.style.transformOrigin = `${nozzleOffsetX}px ${nozzleOffsetY}px`;

    // Ya montó la capa real z-[100], quitar cortina anti-flash
    document.documentElement.classList.remove('nd-intro-active');

    const particles: MistParticle[] = [];
    const startTime = performance.now();
    let didSettle = false;

    const SHAKE_END = 360;
    const SPRAY_END = 1880;
    const EXIT_END = 2220;

    function tick(now: number) {
      if (!canvas || !ctx || !logoBox || !canEl || !maskPath) return;
      const elapsed = now - startTime;
      const rect = logoBox.getBoundingClientRect();

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (elapsed < SHAKE_END) {
        // Fase 1: la lata entra desde abajo a la derecha y se agita (estilo San Andreas)
        const p = elapsed / SHAKE_END;
        const ease = 1 - Math.pow(1 - p, 3);
        const startX = rect.left + rect.width * 0.08;
        const startY = rect.top + rect.height * 0.25;
        const enterX = startX + (1 - ease) * 260;
        const enterY = startY + (1 - ease) * 180;
        const shake = p > 0.35 ? Math.sin(elapsed * 0.085) * 9 : 0;
        // Offset de la boquilla (arriba-centro de la lata)
        canEl.style.opacity = `${Math.min(1, p * 2.2)}`;
        canEl.style.transform = `translate3d(${enterX - nozzleOffsetX}px, ${enterY - nozzleOffsetY}px, 0) rotate(${-24 + shake}deg)`;
      } else if (elapsed < SPRAY_END) {
        // Fase 2: barrido zig-zag rociando el logo real + partículas
        const sp = (elapsed - SHAKE_END) / (SPRAY_END - SHAKE_END);
        const pos = samplePath(sp);
        const nx = rect.left + pos.x * rect.width;
        const ny = rect.top + pos.y * rect.height;

        // Revelado sincronizado de la máscara
        maskPath.style.strokeDashoffset = `${totalLen * (1 - sp)}`;

        // Inclinación dinámica según dirección del trazo
        const tilt = Math.max(-34, Math.min(-10, -22 - pos.vx * 18));
        const jitterY = Math.sin(elapsed * 0.09) * 2;
        canEl.style.opacity = '1';
        canEl.style.transform = `translate3d(${nx - nozzleOffsetX}px, ${ny - nozzleOffsetY + jitterY}px, 0) rotate(${tilt}deg)`;

        // Emitir niebla de spray (capped para sostener 60fps)
        if (particles.length < 220) {
          for (let i = 0; i < 6; i += 1) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.6 + Math.random() * 2.8;
            const color = PAINT_COLORS[Math.floor(Math.random() * PAINT_COLORS.length)];
            particles.push({
              x: nx + (Math.random() - 0.5) * 14,
              y: ny + (Math.random() - 0.5) * 14,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 0.25,
              r: 2 + Math.random() * 14,
              alpha: 0.22 + Math.random() * 0.42,
              decay: 0.018 + Math.random() * 0.02,
              color,
            });
          }
          // Gotas ocasionales frescas cayendo
          if (Math.random() < 0.28) {
            particles.push({
              x: nx + (Math.random() - 0.5) * 24,
              y: ny + 6,
              vx: (Math.random() - 0.5) * 0.3,
              vy: 1.2 + Math.random() * 1.4,
              r: 1.6 + Math.random() * 2.2,
              alpha: 0.85,
              decay: 0.012,
              color: Math.random() < 0.55 ? '255,90,31' : '255,255,255',
              isDrip: true,
            });
          }
        }
      } else {
        // Fase 3: máscara 100% abierta, la lata sale de escena y el logo hace settle pop
        maskPath.style.strokeDashoffset = '0';
        if (!didSettle) {
          didSettle = true;
          setSettled(true);
        }
        const ep = Math.min(1, (elapsed - SPRAY_END) / (EXIT_END - SPRAY_END));
        const last = SPRAY_PATH[SPRAY_PATH.length - 1];
        const lx = rect.left + last.x * rect.width;
        const ly = rect.top + last.y * rect.height;
        const exitX = lx + ep * 320;
        const exitY = ly + ep * 120;
        canEl.style.opacity = `${1 - ep}`;
        canEl.style.transform = `translate3d(${exitX - nozzleOffsetX}px, ${exitY - nozzleOffsetY}px, 0) rotate(${-14 + ep * 28}deg)`;
      }

      // Actualizar y dibujar partículas de pintura
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.isDrip) {
          pt.vy += 0.06;
        } else {
          pt.vx *= 0.94;
          pt.vy *= 0.94;
          pt.r += 0.18;
        }
        pt.alpha -= pt.decay;
        if (pt.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${pt.color},${pt.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (elapsed < TOTAL_MS) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        finishIntro();
      }
    }

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, finishIntro]);

  if (!active) return null;

  return (
    <div
      id="nd-graffiti-preloader"
      aria-label="Cargando nicodograu.cl"
      className={`fixed inset-0 z-[100] bg-[#050608] flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-400 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Textura urbana sutil + resplandor LED naranja */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 48%, rgba(255,90,31,0.22) 0%, rgba(225,29,72,0.10) 28%, rgba(5,6,8,0) 62%), radial-gradient(rgba(255,255,255,0.05) 1px, transparent 0)',
          backgroundSize: '100% 100%, 24px 24px',
        }}
      />

      {/* Marco central del logo revelado con máscara de spray */}
      <div
        ref={logoBoxRef}
        className={`relative w-[290px] sm:w-[390px] aspect-[520/499] transition-transform duration-300 ${
          settled ? 'scale-[1.04]' : 'scale-100'
        }`}
      >
        <svg viewBox="0 0 520 499" className="w-full h-full overflow-visible">
          <defs>
            <filter id="nd-spray-edge" x="-15%" y="-15%" width="130%" height="130%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.065"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="28" />
            </filter>
            <mask id="nd-logo-spray-mask">
              <rect x="0" y="0" width="520" height="499" fill="black" />
              <path
                ref={maskPathRef}
                d="M 42 125 L 458 95 L 437 180 L 52 210 L 36 284 L 489 270 L 468 359 L 73 369 L 125 434 L 426 429"
                fill="none"
                stroke="white"
                strokeWidth="128"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#nd-spray-edge)"
              />
            </mask>
          </defs>

          {/* Fantasma muy tenue tipo plantilla/stencil */}
          <image
            href="/images/brand/logo-nicodograu.webp"
            x="0"
            y="0"
            width="520"
            height="499"
            opacity="0.07"
          />

          {/* Logo real revelado por el chorro de spray */}
          <image
            href="/images/brand/logo-nicodograu.webp"
            x="0"
            y="0"
            width="520"
            height="499"
            mask="url(#nd-logo-spray-mask)"
          />
        </svg>
      </div>

      {/* Subtítulo que aparece al asentar el logo */}
      <p
        className={`mt-3 font-display text-sm sm:text-base tracking-[0.28em] uppercase text-white/90 transition-all duration-300 ${
          settled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        nicodograu<span className="text-[#FF5A1F] font-bold">.cl</span>
      </p>

      {/* Canvas de niebla de spray y gotas frescas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full"
      />

      {/* Lata de spray animada */}
      <div
        ref={canRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 will-change-transform opacity-0"
      >
        <SprayCanSvg />
      </div>

      {/* Botón discreto para saltar */}
      <button
        type="button"
        onClick={finishIntro}
        className="fixed bottom-5 right-5 z-10 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-[11px] font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors cursor-pointer"
      >
        Saltar intro
      </button>
    </div>
  );
}
