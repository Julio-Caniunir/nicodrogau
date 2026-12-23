'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, FileCode2, Sparkles, X } from 'lucide-react';
import { HoloStickerCard } from '@/components/HoloStickerCard';
import {
  buildStickerCardLayers,
  buildStickerSvgMarkup,
  generateDigitalSticker,
  type DigitalStickerSpec,
} from '@/lib/sticker-generator';

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('No se pudo leer el logo'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

const HOLO_FINISH_BY_RARITY: Record<string, string> = {
  common: 'Reverse Holo',
  uncommon: 'Regular Scanline Holo',
  copper: 'Brushed Bronze Foil',
  rare: 'Cosmos Galaxy Holo',
  'silver-ice': 'Frost Mirror Foil',
  'super-rare': 'V-Strike Diagonal Holo',
  'ultra-rare': 'Amazing Burst Foil',
  'toxic-volt': 'Volt Grid Foil',
  epic: 'Radiant Prism Foil',
  'crimson-blaze': 'Ember Flame Foil',
  vmax: 'VMAX Polychrome Foil',
  mythic: 'Rainbow Secret Holo',
  'cosmic-void': 'Void Nebula Foil',
  legendary: 'Secret Gold Foil',
  'dograu-god': 'Black Label Prismatic',
  'founder-myth': 'Royal Diamond Iridescent',
};

export function DigitalStickerModal({
  open,
  onClose,
  raffleId,
  raffleTitle,
  raffleSlug,
  orderCode,
  ticketNumbers,
  initialIndex = 0,
}: {
  open: boolean;
  onClose: () => void;
  raffleId: string;
  raffleTitle: string;
  raffleSlug: string;
  orderCode: string;
  ticketNumbers: string[];
  initialIndex?: number;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, open]);

  const safeIdx = index >= ticketNumbers.length ? 0 : index;

  useEffect(() => {
    if (!open) return;
    const el = chipRefs.current[safeIdx];
    if (el) {
      el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
  }, [open, safeIdx]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && ticketNumbers.length > 1) {
        setIndex((i) => (i - 1 + ticketNumbers.length) % ticketNumbers.length);
      } else if (e.key === 'ArrowRight' && ticketNumbers.length > 1) {
        setIndex((i) => (i + 1) % ticketNumbers.length);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open, ticketNumbers.length]);

  const activeNumber = ticketNumbers[safeIdx] || '';

  const spec: DigitalStickerSpec | null = useMemo(() => {
    if (!open || !activeNumber) return null;
    return generateDigitalSticker({
      raffleId,
      raffleTitle,
      raffleSlug,
      ticketNumber: activeNumber,
      orderCode,
    });
  }, [activeNumber, open, orderCode, raffleId, raffleSlug, raffleTitle]);

  const cardLayers = useMemo(
    () =>
      spec
        ? buildStickerCardLayers(spec, {
            responsive: true,
            logoHref: '/images/brand/logo-nicodograu.webp',
          })
        : null,
    [spec]
  );

  if (!open || !spec || !cardLayers) return null;

  async function handleDownloadSvg() {
    if (!spec) return;
    const logoDataUrl = await loadImageAsDataUrl('/images/brand/logo-nicodograu.png');
    const fullSvg = buildStickerSvgMarkup(spec, { embeddedLogoDataUrl: logoDataUrl });
    const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nicodograu-sticker-${spec.raffleSlug}-${spec.ticketNumber}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleDownloadPng() {
    if (!spec) return;
    setDownloadingPng(true);
    try {
      const logoDataUrl = await loadImageAsDataUrl('/images/brand/logo-nicodograu.png');
      const fullSvg = buildStickerSvgMarkup(spec, { embeddedLogoDataUrl: logoDataUrl });
      const svgBlob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);

      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('No se pudo renderizar el Sticker'));
        img.src = svgUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 1080, 1350);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `nicodograu-sticker-${spec.raffleSlug}-${spec.ticketNumber}.png`;
        a.click();
      }
      URL.revokeObjectURL(svgUrl);
    } finally {
      setDownloadingPng(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Sticker Digital #${spec.ticketNumber}`}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-[#0C1018] border border-white/15 overflow-hidden shadow-2xl my-auto"
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#0E131D] border-b border-white/10">
          <div className="min-w-0 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FF7A45] shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-white truncate">
                Sticker Digital Oficial · #{spec.ticketNumber}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                Edición {spec.rarity.editionName} ({spec.rarity.label}) · {spec.serialCode}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor de sticker"
            className="h-8 w-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Vista previa + Navegación */}
        <div className="p-4 sm:p-6 grid md:grid-cols-12 gap-6 items-center bg-[#07090E]">
          <div className="md:col-span-6 flex flex-col items-center gap-3">
            <div className="w-full flex items-center justify-center gap-2">
              {ticketNumbers.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setIndex((i) => (i - 1 + ticketNumbers.length) % ticketNumbers.length)
                  }
                  aria-label="Sticker anterior"
                  className="hidden sm:inline-flex shrink-0 w-9 h-9 rounded-full bg-white/5 hover:bg-[#FF5A1F] border border-white/15 text-white items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <HoloStickerCard
                backdropSvg={cardLayers.backdropSvg}
                characterSvg={cardLayers.characterSvg}
                rarityId={spec.rarity.id}
                accentColor={spec.rarity.accent}
              />

              {ticketNumbers.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIndex((i) => (i + 1) % ticketNumbers.length)}
                  aria-label="Siguiente sticker"
                  className="hidden sm:inline-flex shrink-0 w-9 h-9 rounded-full bg-white/5 hover:bg-[#FF5A1F] border border-white/15 text-white items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {ticketNumbers.length > 1 && (
              <div className="flex sm:hidden items-center justify-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() =>
                    setIndex((i) => (i - 1 + ticketNumbers.length) % ticketNumbers.length)
                  }
                  aria-label="Sticker anterior"
                  className="min-h-[38px] px-3 rounded-xl bg-white/5 active:bg-[#FF5A1F] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </button>
                <span className="font-mono-num text-xs font-bold text-slate-300">
                  {safeIdx + 1} / {ticketNumbers.length}
                </span>
                <button
                  type="button"
                  onClick={() => setIndex((i) => (i + 1) % ticketNumbers.length)}
                  aria-label="Siguiente sticker"
                  className="min-h-[38px] px-3 rounded-xl bg-white/5 active:bg-[#FF5A1F] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="md:col-span-6 space-y-4">
            <div className="rounded-2xl bg-[#0C1018] border border-white/10 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Rareza</span>
                <span
                  className="font-mono-num font-bold px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: spec.rarity.accentSoft,
                    color: spec.rarity.textAccent,
                  }}
                >
                  {spec.rarity.label} ({spec.rarity.chanceLabel})
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Edición</span>
                <span className="font-semibold text-white">
                  {spec.rarity.editionName} · {HOLO_FINISH_BY_RARITY[spec.rarity.id] || 'Holo'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Personaje</span>
                <span className="font-semibold text-white">
                  {spec.chibi.head.label} · {spec.chibi.pose.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Skin y Patrón</span>
                <span className="font-semibold text-white">
                  {spec.chibi.palette.label} · {spec.chibi.pattern.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Ojos / Boca</span>
                <span className="font-semibold text-white">
                  {spec.chibi.eyes.label} · {spec.chibi.mouth.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Extra</span>
                <span className="font-semibold text-white">{spec.chibi.accessory.label}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Serial Único</span>
                <span className="font-mono-num font-bold text-[#FF7A45]">{spec.serialCode}</span>
              </div>
            </div>

            {ticketNumbers.length > 1 && (
              <div className="space-y-1.5">
                <p className="text-[11px] text-slate-400">
                  Carrusel de stickers ({safeIdx + 1}/{ticketNumbers.length}):
                </p>
                <div className="flex items-center gap-1.5 overflow-x-auto snap-x pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {ticketNumbers.map((num, idx) => (
                    <button
                      key={num}
                      ref={(el) => {
                        chipRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => setIndex(idx)}
                      className={`snap-center shrink-0 px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold border cursor-pointer transition-colors ${
                        idx === safeIdx
                          ? 'bg-[#FF5A1F] text-white border-orange-300'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25'
                      }`}
                    >
                      #{num}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={downloadingPng}
                className="w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap studio-glow cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                {downloadingPng ? 'Generando PNG HD...' : 'Descargar Sticker PNG (HD)'}
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="w-full min-h-[40px] px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-semibold text-xs inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <FileCode2 className="w-4 h-4 text-slate-400 shrink-0" />
                Descargar Vector SVG
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
