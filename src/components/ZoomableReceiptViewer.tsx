'use client';

import { useEffect, useRef, useState } from 'react';
import { Move, RotateCcw } from 'lucide-react';

interface Point {
  x: number;
  y: number;
}

function clampZoom(val: number): number {
  return Math.min(4, Math.max(0.5, Number(val.toFixed(2))));
}

function getPinchDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Visor de comprobante con arrastre por mouse/tactil, zoom con rueda/pellizco y doble toque. */
export function ZoomableReceiptViewer({
  src,
  alt,
  zoom,
  rotation,
  onZoomChange,
  onError,
  imgClassName = 'max-w-full max-h-full object-contain rounded-lg select-none',
}: {
  src: string;
  alt: string;
  zoom: number;
  rotation: number;
  onZoomChange: (nextZoom: number) => void;
  onError?: () => void;
  imgClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const pinchDistRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    setPan({ x: 0, y: 0 });
  }, [src]);

  useEffect(() => {
    if (zoom <= 1) {
      setPan({ x: 0, y: 0 });
    }
  }, [zoom]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    function handleWheel(e: WheelEvent) {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.2 : -0.2;
      onZoomChange(clampZoom(zoom + step));
    }
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [onZoomChange, zoom]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.currentTarget;
    target.setPointerCapture?.(e.pointerId);

    const pt = { x: e.clientX, y: e.clientY };
    pointersRef.current.set(e.pointerId, pt);

    if (pointersRef.current.size === 1) {
      setDragging(true);
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        const next = zoom > 1.2 ? 1 : 2;
        onZoomChange(next);
        if (next === 1) setPan({ x: 0, y: 0 });
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    } else if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      pinchDistRef.current = getPinchDistance(p1, p2);
      setDragging(false);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev) return;

    const next = { x: e.clientX, y: e.clientY };
    pointersRef.current.set(e.pointerId, next);

    if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = getPinchDistance(p1, p2);
      if (pinchDistRef.current && pinchDistRef.current > 0) {
        const ratio = dist / pinchDistRef.current;
        if (Math.abs(ratio - 1) > 0.015) {
          onZoomChange(clampZoom(zoom * ratio));
          pinchDistRef.current = dist;
        }
      } else {
        pinchDistRef.current = dist;
      }
      return;
    }

    if (pointersRef.current.size === 1 && dragging) {
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchDistRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setDragging(false);
    }
  }

  const isMovedOrZoomed = zoom !== 1 || pan.x !== 0 || pan.y !== 0 || rotation !== 0;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: 'none' }}
      className={`relative w-full h-full overflow-hidden flex items-center justify-center select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        onError={onError}
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotate(${rotation}deg)`,
          transformOrigin: 'center center',
          transition: dragging ? 'none' : 'transform 140ms ease',
        }}
        className={imgClassName}
      />

      <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 border border-white/10 text-[10px] text-slate-300 backdrop-blur-sm">
          <Move className="w-3 h-3 text-[#FF7A45]" />
          Arrastra con dedo o mouse · Doble toque para zoom
        </span>
        {isMovedOrZoomed && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setPan({ x: 0, y: 0 });
              onZoomChange(1);
            }}
            className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/80 hover:bg-[#FF5A1F] border border-white/15 text-[10px] font-semibold text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Centrar
          </button>
        )}
      </div>
    </div>
  );
}
