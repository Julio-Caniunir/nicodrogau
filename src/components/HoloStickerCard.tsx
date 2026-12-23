'use client';

import { useEffect, useRef, useState } from 'react';

// Partículas traseras detrás del personaje (zona centro/superior alrededor del sticker)
const BACK_PARTICLES = [
  { top: '14%', left: '16%', size: 5, color: '#ffffff', dur: '2.1s', delay: '0s' },
  { top: '18%', left: '44%', size: 4, color: '#fde047', dur: '2.6s', delay: '0.4s' },
  { top: '16%', left: '78%', size: 5.5, color: '#38bdf8', dur: '2.3s', delay: '0.2s' },
  { top: '24%', left: '24%', size: 4.5, color: '#f472b6', dur: '1.9s', delay: '0.7s' },
  { top: '26%', left: '66%', size: 5, color: '#ffffff', dur: '2.4s', delay: '0.1s' },
  { top: '31%', left: '14%', size: 6, color: '#fde047', dur: '2.0s', delay: '0.9s' },
  { top: '34%', left: '84%', size: 5, color: '#ffffff', dur: '2.2s', delay: '0.5s' },
  { top: '39%', left: '28%', size: 4.5, color: '#38bdf8', dur: '2.7s', delay: '1.2s' },
  { top: '40%', left: '72%', size: 6, color: '#f472b6', dur: '1.8s', delay: '0.3s' },
  { top: '46%', left: '18%', size: 5, color: '#ffffff', dur: '2.5s', delay: '0.8s' },
  { top: '48%', left: '82%', size: 4.5, color: '#fde047', dur: '2.1s', delay: '1.4s' },
  { top: '53%', left: '34%', size: 5.5, color: '#6ee7b7', dur: '2.3s', delay: '0.6s' },
  { top: '54%', left: '66%', size: 4.5, color: '#38bdf8', dur: '1.9s', delay: '1.1s' },
  { top: '22%', left: '54%', size: 4, color: '#fde047', dur: '2.2s', delay: '0.5s' },
  { top: '36%', left: '48%', size: 5, color: '#ffffff', dur: '2.4s', delay: '1.0s' },
  { top: '58%', left: '20%', size: 4.5, color: '#f472b6', dur: '2.0s', delay: '0.2s' },
  { top: '59%', left: '78%', size: 4.5, color: '#ffffff', dur: '2.6s', delay: '0.7s' },
];

// Pocas partículas sutiles en la capa delantera (esquinas/bordes sobre el holo)
const FRONT_PARTICLES = [
  { top: '14%', left: '86%', size: 3.5, color: '#ffffff', dur: '2.2s', delay: '0.2s' },
  { top: '42%', left: '10%', size: 3.5, color: '#fde047', dur: '2.6s', delay: '0.9s' },
  { top: '56%', left: '89%', size: 3.5, color: '#38bdf8', dur: '2.4s', delay: '0.5s' },
  { top: '86%', left: '16%', size: 3.5, color: '#ffffff', dur: '2.1s', delay: '1.1s' },
];

export function HoloStickerCard({
  backdropSvg,
  characterSvg,
  rarityId,
  accentColor,
  size = 'default',
}: {
  backdropSvg: string;
  characterSvg: string;
  rarityId: string;
  accentColor: string;
  size?: 'default' | 'lg' | 'xl';
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    const sizeClass =
    size === 'xl'
      ? 'max-w-[340px] sm:max-w-[430px]'
      : size === 'lg'
        ? 'max-w-[310px] sm:max-w-[360px]'
        : 'max-w-[300px]';

  return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function applyTilt(clientX: number, clientY: number) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

    const rx = ((0.5 - py) * 26).toFixed(2);
    const ry = ((px - 0.5) * 28).toFixed(2);
    const mx = `${(px * 100).toFixed(1)}%`;
    const my = `${(py * 100).toFixed(1)}%`;
    const holoX = `${(25 + px * 50).toFixed(1)}%`;
    const holoY = `${(25 + py * 50).toFixed(1)}%`;
    const dx = px - 0.5;
    const dy = py - 0.5;
    const distFromCenter = Math.min(1, Math.hypot(dx * 2, dy * 2)).toFixed(3);
    const pointerDeg = `${((Math.atan2(dy, dx) * 180) / Math.PI + 125).toFixed(1)}deg`;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${rx}deg`);
      el.style.setProperty('--ry', `${ry}deg`);
      el.style.setProperty('--mx', mx);
      el.style.setProperty('--my', my);
      el.style.setProperty('--px-left', px.toFixed(3));
      el.style.setProperty('--px-top', py.toFixed(3));
      el.style.setProperty('--holo-pos-x', holoX);
      el.style.setProperty('--holo-pos-y', holoY);
      el.style.setProperty('--pointer-from-center', distFromCenter);
      el.style.setProperty('--pointer-deg', pointerDeg);
      el.style.setProperty('--holo-scale', '1.03');
    });
  }

  function resetTilt() {
    setInteracting(false);
    const el = cardRef.current;
    if (!el) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    el.style.setProperty('--px-left', '0.5');
    el.style.setProperty('--px-top', '0.5');
    el.style.setProperty('--holo-pos-x', '50%');
    el.style.setProperty('--holo-pos-y', '50%');
    el.style.setProperty('--pointer-from-center', '0.15');
    el.style.setProperty('--pointer-deg', '115deg');
    el.style.setProperty('--holo-scale', '1');
  }

  const sizeClass =
    size === 'xl'
      ? 'max-w-[340px] sm:max-w-[430px]'
      : size === 'lg'
        ? 'max-w-[310px] sm:max-w-[360px]'
        : 'max-w-[300px]';

  return (
    <div className="w-full flex flex-col items-center gap-2">
      <div className="holo-stage w-full flex justify-center py-2">
        <div
          ref={cardRef}
          data-rarity={rarityId}
          onPointerEnter={(e) => {
            setInteracting(true);
            applyTilt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!interacting) setInteracting(true);
            applyTilt(e.clientX, e.clientY);
          }}
          onPointerLeave={resetTilt}
          onPointerCancel={resetTilt}
          onPointerUp={resetTilt}
          style={{
            boxShadow: interacting
              ? `0 24px 48px -12px rgba(0,0,0,0.85), 0 0 36px -6px ${accentColor}66`
              : `0 18px 36px -14px rgba(0,0,0,0.8), 0 0 22px -10px ${accentColor}40`,
          }}
          className={`holo-card w-full ${sizeClass} aspect-[4/5] rounded-2xl border border-white/15 [&_svg]:w-full [&_svg]:h-full [&_svg]:block select-none ${interacting ? 'is-interacting' : ''
            }`}
        >
          {/* 1. Fondo y marco de tarjeta */}
          <div
            className="relative z-[5] w-full h-full rounded-2xl overflow-hidden"
            dangerouslySetInnerHTML={{ __html: backdropSvg }}
          />

          {/* 2. Capa TRASERA de partículas + shader de rareza detrás del Chibi */}
          <div className="holo-sparkles" aria-hidden="true" />
          <div className="holo-foil" aria-hidden="true" />
          {BACK_PARTICLES.map((p, idx) => (
            <span
              key={`b-${idx}`}
              aria-hidden="true"
              className="holo-particle-back"
              style={
                {
                  top: p.top,
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  color: p.color,
                  '--dur': p.dur,
                  '--delay': p.delay,
                } as React.CSSProperties
              }
            />
          ))}

          {/* 3. Sticker Chibi elevado por DELANTE de las partículas traseras */}
          <div
            className="holo-layer-character"
            dangerouslySetInnerHTML={{ __html: characterSvg }}
          />

          {/* 4. Capa DELANTERA: toque sutil de sparkles + glare especular */}
          <div className="holo-sparkles-front" aria-hidden="true" />
          <div className="holo-glare" aria-hidden="true" />
          {FRONT_PARTICLES.map((p, idx) => (
            <span
              key={`f-${idx}`}
              aria-hidden="true"
              className="holo-particle-front"
              style={
                {
                  top: p.top,
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  color: p.color,
                  '--dur': p.dur,
                  '--delay': p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
      <p className="text-[10px] text-slate-400 text-center">
        Pasa el mouse o desliza el dedo sobre la carta para ver el brillo holo 3D
      </p>
    </div>
  );
}
