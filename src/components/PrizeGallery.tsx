'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  Play,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ZoomableReceiptViewer } from '@/components/ZoomableReceiptViewer';
import { isVideoUrl } from '@/lib/media';

export function PrizeGallery({
  mainImage,
  title,
  gallery,
  variant = 'detail',
  priceBadge,
}: {
  mainImage: string;
  title: string;
  gallery: string[];
  variant?: 'detail' | 'featured';
  priceBadge?: string;
}) {
  const images = useMemo(
    () => Array.from(new Set([mainImage, ...gallery].filter(Boolean))),
    [mainImage, gallery]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const safeIdx = activeIdx >= images.length ? 0 : activeIdx;
  const activeSrc = images[safeIdx] || mainImage;
  const activeIsVideo = isVideoUrl(activeSrc);

  const goPrev = useCallback(() => {
    setZoom(1);
    setActiveIdx((i) => (i - 1 + images.length) % images.length);
  }, [images.length]);

  const goNext = useCallback(() => {
    setZoom(1);
    setActiveIdx((i) => (i + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowLeft' && images.length > 1) goPrev();
      else if (e.key === 'ArrowRight' && images.length > 1) goNext();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, images.length, lightboxOpen]);

  function openLightbox() {
    setZoom(1);
    setLightboxOpen(true);
  }

  return (
    <div className="h-full flex flex-col justify-between gap-2.5">
      {/* VISOR PRINCIPAL CON FONDO DIFUMINADO PARA NO RECORTAR FOTOS */}
      <div
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || images.length <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const diff = touchStartX.current - endX;
          if (Math.abs(diff) > 40) {
            if (diff > 0) goNext();
            else goPrev();
          }
          touchStartX.current = null;
        }}
        className={`group relative overflow-hidden bg-[#07090E] ${
          variant === 'featured'
            ? 'aspect-[16/10] sm:min-h-[360px] lg:aspect-auto lg:h-[460px] max-h-[520px] rounded-2xl lg:rounded-none lg:rounded-tl-3xl border border-white/10 lg:border-0'
            : 'rounded-2xl border border-white/10 aspect-[16/10] max-h-[520px]'
        }`}
      >
        {/* Fondo ambientado */}
        {activeIsVideo ? (
          <video
            src={activeSrc}
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 pointer-events-none"
          />
        ) : (
          <img
            src={activeSrc}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 pointer-events-none"
          />
        )}

        {/* Video (vertical 9:16 contenido y centrado) o imagen completa sin cortes */}
        {activeIsVideo ? (
          <div className="relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-3">
            <video
              key={activeSrc}
              src={activeSrc}
              controls
              playsInline
              preload="metadata"
              className="max-w-full max-h-full w-auto h-auto rounded-xl bg-black object-contain shadow-2xl"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={openLightbox}
            aria-label={`Ampliar foto ${safeIdx + 1} de ${title}`}
            className="relative z-10 w-full h-full flex items-center justify-center cursor-zoom-in"
          >
            <img
              src={activeSrc}
              alt={`${title} · foto ${safeIdx + 1}`}
              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
            />
          </button>
        )}

        {/* Controles previos / siguiente */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Foto anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-[#FF5A1F] border border-white/15 text-white inline-flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Foto siguiente"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-[#FF5A1F] border border-white/15 text-white inline-flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Badges inferiores (en video se elevan/ocultan para no tapar controles nativos) */}
        <div
          className={`pointer-events-none absolute inset-x-3 z-20 flex items-center justify-between gap-2 ${
            activeIsVideo ? 'top-3' : 'bottom-3'
          }`}
        >
          <button
            type="button"
            onClick={openLightbox}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 hover:bg-[#FF5A1F] border border-white/15 text-[11px] font-semibold text-white backdrop-blur-sm transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Ver grande</span>
            {images.length > 1 && (
              <span className="font-mono-num text-slate-300 ml-0.5">
                ({safeIdx + 1}/{images.length})
              </span>
            )}
          </button>

          {priceBadge && (
            <div className="px-3 py-1 rounded-xl bg-slate-950/90 border border-[#FF5A1F]/40 font-mono-num text-xs sm:text-sm font-bold text-[#FF7A45] backdrop-blur-md">
              {priceBadge}
            </div>
          )}
        </div>
      </div>

      {/* TIRA DE MINIATURAS SIN BARRA DE SCROLL */}
      {images.length > 1 && (
        <div
          className={`grid grid-cols-4 sm:grid-cols-6 gap-2 ${
            variant === 'featured' ? 'px-1 lg:px-4 lg:pb-3' : ''
          }`}
        >
          {images.map((src, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={src}
                type="button"
                onClick={() => {
                  setZoom(1);
                  setActiveIdx(idx);
                }}
                className={`relative w-full aspect-[16/10] rounded-xl overflow-hidden border bg-[#07090E] transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]/40 opacity-100'
                    : 'border-white/10 opacity-60 hover:opacity-100'
                }`}
                aria-label={`Ver ${isVideoUrl(src) ? 'video' : 'foto'} ${idx + 1} de ${title}`}
              >
                {isVideoUrl(src) ? (
                  <>
                    <video
                      src={src}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
                      <span className="w-6 h-6 rounded-full bg-black/75 border border-white/25 flex items-center justify-center text-white">
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      </span>
                    </span>
                  </>
                ) : (
                  <img
                    src={src}
                    alt={`${title} miniatura ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* MODAL LIGHTBOX PANTALLA COMPLETA CON ZOOM Y ARRASTRE */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galería de ${title}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col"
        >
          {/* Barra superior */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-3 px-4 py-3 bg-[#0C1018]/90 border-b border-white/10"
          >
            <div className="min-w-0 flex items-center gap-2">
              <Images className="w-4 h-4 text-[#FF7A45] shrink-0" />
              <p className="font-display text-sm font-bold text-white truncate">{title}</p>
              {images.length > 1 && (
                <span className="font-mono-num text-xs text-slate-400 shrink-0">
                  {safeIdx + 1} / {images.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!activeIsVideo && (
                <>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                    aria-label="Alejar foto"
                    className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-mono-num text-[11px] text-slate-300 w-10 text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
                    aria-label="Acercar foto"
                    className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Cerrar galería"
                className="ml-1 h-8 w-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Visor central */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 overflow-hidden flex items-center justify-center p-2 sm:p-6"
          >
            {activeIsVideo ? (
              <video
                key={`${activeSrc}-modal`}
                src={activeSrc}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="w-auto h-auto max-w-full max-h-[72dvh] rounded-xl bg-black object-contain shadow-2xl"
              />
            ) : (
              <ZoomableReceiptViewer
                src={activeSrc}
                alt={`${title} · foto ${safeIdx + 1}`}
                zoom={zoom}
                rotation={0}
                onZoomChange={setZoom}
                imgClassName="max-w-full max-h-[72vh] object-contain rounded-xl select-none"
              />
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Foto anterior"
                  className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/75 hover:bg-[#FF5A1F] border border-white/20 text-white inline-flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Foto siguiente"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/75 hover:bg-[#FF5A1F] border border-white/20 text-white inline-flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Tira inferior de miniaturas en el lightbox */}
          {images.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="px-4 py-3 bg-[#0C1018]/90 border-t border-white/10 flex flex-wrap items-center justify-center gap-2"
            >
              {images.map((src, idx) => (
                <button
                  key={`${src}-modal`}
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setActiveIdx(idx);
                  }}
                  className={`shrink-0 w-16 aspect-[16/10] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                    idx === safeIdx
                      ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]/40 opacity-100'
                      : 'border-white/10 opacity-50 hover:opacity-100'
                  }`}
                >
                  {isVideoUrl(src) ? (
                    <span className="w-full h-full bg-[#07090E] flex items-center justify-center text-[#FF8A5C]">
                      <Play className="w-4 h-4 fill-current" />
                    </span>
                  ) : (
                    <img
                      src={src}
                      alt={`${title} vista ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
