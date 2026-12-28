'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Maximize2, Sparkles, Ticket } from 'lucide-react';
import { DigitalStickerModal } from '@/components/DigitalStickerModal';
import { HoloStickerCard } from '@/components/HoloStickerCard';
import { buildStickerCardLayers, generateDigitalSticker } from '@/lib/sticker-generator';
import type { TicketRecord } from '@/types/domain';

export function OrderStickersStrip({
  raffleId,
  raffleTitle,
  raffleSlug,
  orderCode,
  tickets,
  canDownloadStickers,
  defaultExpanded = true,
}: {
  raffleId: string;
  raffleTitle: string;
  raffleSlug: string;
  orderCode: string;
  tickets: TicketRecord[];
  canDownloadStickers: boolean;
  defaultExpanded?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const confirmedTickets = useMemo(
    () => tickets.filter((t) => t.status === 'CONFIRMED'),
    [tickets]
  );
  const pendingTickets = useMemo(
    () => tickets.filter((t) => t.status !== 'CONFIRMED'),
    [tickets]
  );

  const confirmedSpecs = useMemo(() => {
    if (!canDownloadStickers || confirmedTickets.length === 0) return [];
    return confirmedTickets.map((t) => ({
      ticket: t,
      spec: generateDigitalSticker({
        raffleId,
        raffleTitle,
        raffleSlug,
        ticketNumber: t.number,
        orderCode,
      }),
    }));
  }, [canDownloadStickers, confirmedTickets, orderCode, raffleId, raffleSlug, raffleTitle]);

  const safeIdx =
    confirmedSpecs.length > 0 && activeIndex < confirmedSpecs.length ? activeIndex : 0;
  const activeEntry = confirmedSpecs[safeIdx] ?? null;

  // Solo renderiza las capas SVG 3D de UNA tarjeta activa a la vez
  const activeLayers = useMemo(() => {
    if (!activeEntry) return null;
    return buildStickerCardLayers(activeEntry.spec, {
      responsive: true,
      logoHref: '/images/brand/logo-nicodograu.webp',
    });
  }, [activeEntry]);

  useEffect(() => {
    const el = chipRefs.current[safeIdx];
    if (el) {
      el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
  }, [safeIdx]);

  const totalConfirmed = confirmedSpecs.length;
  const hasMultiple = totalConfirmed > 1;

  function goPrev() {
    if (!hasMultiple) return;
    setActiveIndex((i) => (i - 1 + totalConfirmed) % totalConfirmed);
  }

  function goNext() {
    if (!hasMultiple) return;
    setActiveIndex((i) => (i + 1) % totalConfirmed);
  }

  if (!canDownloadStickers || totalConfirmed === 0 || !activeEntry || !activeLayers) {
    return (
      <div className="space-y-2">
        <span className="block text-[11px] font-semibold text-slate-400">
          Tus números ({tickets.length}):
        </span>
        <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tickets.map((t) => {
            const isConfirmed = t.status === 'CONFIRMED';
            return (
              <span
                key={t.id}
                title={
                  isConfirmed
                    ? 'Inicia sesión para desbloquear tu Sticker Digital'
                    : 'Sticker se desbloquea al confirmar tu transferencia'
                }
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold border ${
                  isConfirmed
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                }`}
              >
                {isConfirmed ? (
                  <Lock className="w-3 h-3 opacity-75" />
                ) : (
                  <Ticket className="w-3 h-3" />
                )}
                #{t.number}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  const { spec } = activeEntry;

  return (
    <>
      <div className="space-y-3">
        {/* Cabecera del carrusel */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#FF7A45]" />
            <span className="text-[11px] font-semibold text-slate-300">
              {hasMultiple
                ? expanded
                  ? `Colección de Stickers (${safeIdx + 1} de ${totalConfirmed})`
                  : `${totalConfirmed} Stickers Digitales desbloqueados`
                : 'Tu Sticker Digital Coleccionable'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-200 cursor-pointer transition-colors"
            >
              {expanded ? 'Ocultar vista 3D' : 'Vista 3D'}
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF5A1F]/15 hover:bg-[#FF5A1F]/25 border border-[#FF5A1F]/40 text-[11px] font-bold text-[#FF7A45] cursor-pointer transition-colors"
            >
              <Maximize2 className="w-3 h-3" />
              Ver / Descargar HD
            </button>
          </div>
        </div>

        {/* Visor de UNA sola tarjeta + controles carrusel (colapsable para ahorrar espacio) */}
        {expanded && (
        <div className="rounded-2xl bg-[#07090E]/90 border border-white/10 p-4 sm:p-5 grid md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-6 flex flex-col items-center gap-3">
            <div className="w-full flex items-center justify-center gap-2 sm:gap-3">
              {hasMultiple && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Sticker anterior"
                  className="hidden sm:inline-flex shrink-0 w-9 h-9 rounded-full bg-white/5 hover:bg-[#FF5A1F] border border-white/15 text-white items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <div className="w-full max-w-[250px]">
                <HoloStickerCard
                  backdropSvg={activeLayers.backdropSvg}
                  characterSvg={activeLayers.characterSvg}
                  rarityId={spec.rarity.id}
                  accentColor={spec.rarity.accent}
                />
              </div>

              {hasMultiple && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Siguiente sticker"
                  className="hidden sm:inline-flex shrink-0 w-9 h-9 rounded-full bg-white/5 hover:bg-[#FF5A1F] border border-white/15 text-white items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {hasMultiple && (
              <div className="flex sm:hidden items-center justify-center gap-3 w-full">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Sticker anterior"
                  className="min-h-[38px] px-3 rounded-xl bg-white/5 active:bg-[#FF5A1F] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </button>
                <span className="font-mono-num text-xs font-bold text-slate-300">
                  {safeIdx + 1} / {totalConfirmed}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Siguiente sticker"
                  className="min-h-[38px] px-3 rounded-xl bg-white/5 active:bg-[#FF5A1F] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Ficha del sticker activo */}
          <div className="md:col-span-6 space-y-3">
            <div className="rounded-xl bg-[#0C1018] border border-white/10 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Ticket / Sticker</span>
                <span className="font-mono-num text-sm font-bold text-white">
                  #{spec.ticketNumber}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Rareza</span>
                <span
                  className="font-mono-num font-bold px-2.5 py-0.5 rounded-full text-[11px]"
                  style={{
                    backgroundColor: spec.rarity.accentSoft,
                    color: spec.rarity.textAccent,
                  }}
                >
                  {spec.rarity.label} ({spec.rarity.chanceLabel})
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Moto / Stunt</span>
                <span className="font-semibold text-white text-right">
                  {spec.moto.model.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Serie / Acabado</span>
                <span className="font-semibold text-slate-200 text-right">
                  {spec.moto.colorway.label} · {spec.moto.aura.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Serial Único</span>
                <span className="font-mono-num font-bold text-[#FF7A45]">{spec.serialCode}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="w-full min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              Descargar PNG HD o Vector SVG
            </button>
          </div>
        </div>
        )}

        {/* Tira horizontal tipo carrusel cuando hay múltiples stickers o está colapsada */}
        {(hasMultiple || !expanded) && (
          <div className="flex items-center gap-1.5 overflow-x-auto snap-x pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {confirmedSpecs.map(({ ticket, spec: itemSpec }, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={ticket.id}
                  ref={(el) => {
                    chipRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    if (!expanded) setModalOpen(true);
                  }}
                  title={expanded ? 'Seleccionar sticker' : 'Abrir sticker HD en modal'}
                  className={`snap-center shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono-num text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF5A1F] text-white border-orange-300 shadow-sm'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: itemSpec.rarity.accent }}
                  />
                  <span>#{ticket.number}</span>
                  <span className="text-[9px] uppercase tracking-wider opacity-85">
                    {itemSpec.rarity.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Tickets pendientes si hubiera mixtos en la misma orden */}
        {pendingTickets.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-slate-400 mr-1">Por confirmar:</span>
            {pendingTickets.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono-num text-[11px] font-bold bg-amber-500/15 border border-amber-500/35 text-amber-300"
              >
                <Ticket className="w-3 h-3" />#{t.number}
              </span>
            ))}
          </div>
        )}
      </div>

      <DigitalStickerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        raffleId={raffleId}
        raffleTitle={raffleTitle}
        raffleSlug={raffleSlug}
        orderCode={orderCode}
        ticketNumbers={confirmedSpecs.map((c) => c.ticket.number)}
        initialIndex={safeIdx}
      />
    </>
  );
}
