'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  Maximize2,
  Search,
  Sparkles,
  Ticket,
  Upload,
} from 'lucide-react';
import { DigitalStickerModal } from '@/components/DigitalStickerModal';
import { HoloStickerCard } from '@/components/HoloStickerCard';
import { OrderDetailModal } from '@/components/OrderDetailModal';
import { VerifierClient } from '@/components/VerifierClient';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import { buildStickerCardLayers, generateDigitalSticker } from '@/lib/sticker-generator';
import type { OrderWithDetails } from '@/types/domain';

interface ConfirmedStickerItem {
  key: string;
  ticketNumber: string;
  raffleId: string;
  raffleTitle: string;
  raffleSlug: string;
  orderCode: string;
}

export function MyTicketsClient({
  userName,
  userEmail,
  orders,
  raffles,
  initialTab = 'NUMBERS',
  pageTitle = 'Mis Stickers y Números',
}: {
  userName: string;
  userEmail: string;
  orders: OrderWithDetails[];
  raffles?: Array<{ id: string; title: string }>;
  initialTab?: 'NUMBERS' | 'ORDERS' | 'VERIFY';
  pageTitle?: string;
}) {
  const showVerifyTab = Array.isArray(raffles);
  const [tab, setTab] = useState<'NUMBERS' | 'ORDERS' | 'VERIFY'>(
    initialTab === 'VERIFY' && !showVerifyTab ? 'NUMBERS' : initialTab
  );
  const [activeStickerIdx, setActiveStickerIdx] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState<OrderWithDetails | null>(null);
  const [showExpired, setShowExpired] = useState(false);

  // Separar órdenes vigentes vs expiradas/rechazadas
  const pendingOrders = useMemo(
    () =>
      orders.filter((o) => o.status === 'AWAITING_PROOF' || o.status === 'PENDING_REVIEW'),
    [orders]
  );
  const confirmedOrders = useMemo(
    () => orders.filter((o) => o.status === 'CONFIRMED'),
    [orders]
  );
  const expiredOrders = useMemo(
    () => orders.filter((o) => o.status === 'EXPIRED' || o.status === 'REJECTED'),
    [orders]
  );

  // Lista plana de todos los tickets confirmados (cada uno tiene su Sticker Digital HD)
  const confirmedStickers = useMemo(() => {
    const items: Array<
      ConfirmedStickerItem & { spec: ReturnType<typeof generateDigitalSticker> }
    > = [];
    for (const order of confirmedOrders) {
      for (const t of order.tickets) {
        if (t.status !== 'CONFIRMED') continue;
        const spec = generateDigitalSticker({
          raffleId: order.raffle.id,
          raffleTitle: order.raffle.title,
          raffleSlug: order.raffle.slug,
          ticketNumber: t.number,
          orderCode: order.orderCode,
        });
        items.push({
          key: `${order.id}-${t.id}`,
          ticketNumber: t.number,
          raffleId: order.raffle.id,
          raffleTitle: order.raffle.title,
          raffleSlug: order.raffle.slug,
          orderCode: order.orderCode,
          spec,
        });
      }
    }
    return items;
  }, [confirmedOrders]);

  // Agrupados por rifa para que la pestaña "Mis Números" sea súper clara y humana
  const groupedByRaffle = useMemo(() => {
    const map = new Map<
      string,
      {
        raffleId: string;
        raffleTitle: string;
        raffleSlug: string;
        entries: Array<{ globalIdx: number; item: (typeof confirmedStickers)[number] }>;
      }
    >();
    confirmedStickers.forEach((item, globalIdx) => {
      const existing = map.get(item.raffleId);
      if (existing) {
        existing.entries.push({ globalIdx, item });
      } else {
        map.set(item.raffleId, {
          raffleId: item.raffleId,
          raffleTitle: item.raffleTitle,
          raffleSlug: item.raffleSlug,
          entries: [{ globalIdx, item }],
        });
      }
    });
    return Array.from(map.values());
  }, [confirmedStickers]);

  const totalPendingNumbers = useMemo(
    () =>
      pendingOrders.reduce(
        (sum, o) => sum + o.tickets.filter((t) => t.status !== 'CONFIRMED').length,
        0
      ),
    [pendingOrders]
  );

  const safeIdx =
    confirmedStickers.length > 0 && activeStickerIdx < confirmedStickers.length
      ? activeStickerIdx
      : 0;
  const activeItem = confirmedStickers[safeIdx] ?? null;

  // Renderizar capas SVG 3D SOLO para el sticker seleccionado en la vitrina
  const activeLayers = useMemo(() => {
    if (!activeItem) return null;
    return buildStickerCardLayers(activeItem.spec, {
      responsive: true,
      logoHref: '/images/brand/logo-nicodograu.webp',
    });
  }, [activeItem]);

  // Números del mismo sorteo para el modal carrusel
  const modalNumbers = useMemo(() => {
    if (!activeItem) return [];
    return confirmedStickers
      .filter((s) => s.raffleId === activeItem.raffleId && s.orderCode === activeItem.orderCode)
      .map((s) => s.ticketNumber);
  }, [activeItem, confirmedStickers]);

  const modalInitialIdx = useMemo(() => {
    if (!activeItem) return 0;
    const idx = modalNumbers.indexOf(activeItem.ticketNumber);
    return idx >= 0 ? idx : 0;
  }, [activeItem, modalNumbers]);

  function goPrev() {
    if (confirmedStickers.length <= 1) return;
    setActiveStickerIdx((i) => (i - 1 + confirmedStickers.length) % confirmedStickers.length);
  }

  function goNext() {
    if (confirmedStickers.length <= 1) return;
    setActiveStickerIdx((i) => (i + 1) % confirmedStickers.length);
  }

  function handleSelectTicketFromModal(orderCode: string, ticketNumber: string) {
    const idx = confirmedStickers.findIndex(
      (s) => s.orderCode === orderCode && s.ticketNumber === ticketNumber
    );
    if (idx >= 0) {
      setActiveStickerIdx(idx);
      setTab('NUMBERS');
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-5">
      {/* Cabecera simple y humana */}
      <div className="rounded-2xl bg-[#0C1018] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5 truncate">
            Hola <strong className="text-white">{userName}</strong> · {userEmail}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0 w-full sm:w-auto">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-center">
            <p className="font-mono-num text-base font-bold text-emerald-300 leading-tight">
              {confirmedStickers.length}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-emerald-300/80 whitespace-nowrap">
              Confirmados
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-center">
            <p className="font-mono-num text-base font-bold text-amber-300 leading-tight">
              {totalPendingNumbers}
            </p>
            <p className="text-[10px] uppercase tracking-wider text-amber-300/80 whitespace-nowrap">
              Por confirmar
            </p>
          </div>
          <Link
            href="/#sorteos"
            className="col-span-2 sm:col-span-1 min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 studio-glow transition-all whitespace-nowrap"
          >
            Ver Sorteos
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Aviso directo solo si hay compras esperando comprobante o validación */}
      {pendingOrders.length > 0 && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Clock className="w-4 h-4" />
            Tienes {pendingOrders.length}{' '}
            {pendingOrders.length === 1 ? 'compra pendiente' : 'compras pendientes'}
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {pendingOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl bg-[#07090E]/90 border border-amber-500/25 px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{order.raffle.title}</p>
                  <p className="text-[11px] text-amber-200/80 font-mono-num">
                    {order.tickets.length} núm. · {formatCLP(order.totalAmount)} ·{' '}
                    {getStatusLabel(order.status)}
                  </p>
                </div>
                <Link
                  href={`/pedido/${order.orderCode}`}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] whitespace-nowrap"
                >
                  <Upload className="w-3 h-3" />
                  {order.status === 'AWAITING_PROOF' ? 'Subir pago' : 'Ver estado'}
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {orders.length === 0 && !showVerifyTab ? (
        <div className="rounded-3xl bg-[#0C1018] border border-white/10 p-10 text-center space-y-4">
          <Ticket className="w-10 h-10 text-slate-500 mx-auto" />
          <div className="space-y-1">
            <p className="font-display text-lg font-bold text-white">
              Aún no tienes tickets ni stickers
            </p>
            <p className="text-sm text-slate-400">
              Participa en un sorteo activo para desbloquear tu primera carta coleccionable.
            </p>
          </div>
          <Link
            href="/#sorteos"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white font-bold text-sm studio-glow"
          >
            Ver Sorteos Activos
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* COLUMNA IZQUIERDA (PROTAGONISTA): Vitrina de 1 Sticker 3D en vivo */}
          <aside className="lg:col-span-5 rounded-3xl bg-[#0C1018] border border-white/10 p-5 space-y-4 lg:sticky lg:top-24">
            {activeItem && activeLayers ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <Sparkles className="w-4 h-4 text-[#FF7A45]" />
                    Tu Sticker ({safeIdx + 1} de {confirmedStickers.length})
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded-full font-mono-num text-[11px] font-bold"
                    style={{
                      backgroundColor: activeItem.spec.rarity.accentSoft,
                      color: activeItem.spec.rarity.textAccent,
                    }}
                  >
                    {activeItem.spec.rarity.label}
                  </span>
                </div>

                <div className="flex items-center justify-center gap-2">
                  {confirmedStickers.length > 1 && (
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Sticker anterior"
                      className="shrink-0 w-9 h-9 rounded-full bg-white/5 hover:bg-[#FF5A1F] border border-white/15 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  )}

                  <div className="w-full max-w-[260px]">
                    <HoloStickerCard
                      backdropSvg={activeLayers.backdropSvg}
                      characterSvg={activeLayers.characterSvg}
                      rarityId={activeItem.spec.rarity.id}
                      accentColor={activeItem.spec.rarity.accent}
                    />
                  </div>

                  {confirmedStickers.length > 1 && (
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Siguiente sticker"
                      className="shrink-0 w-9 h-9 rounded-full bg-white/5 hover:bg-[#FF5A1F] border border-white/15 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="rounded-xl bg-[#07090E] border border-white/10 p-3 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">
                      #{activeItem.ticketNumber} · {activeItem.spec.moto.model.label}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {activeItem.raffleTitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-[11px] cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Ampliar / HD
                  </button>
                </div>
              </>
            ) : (
              <div className="py-10 text-center space-y-2">
                <Clock className="w-8 h-8 text-amber-400 mx-auto" />
                <p className="font-display text-base font-bold text-white">
                  Tus Stickers se desbloquean al confirmar
                </p>
                <p className="text-xs text-slate-400">
                  En cuanto validemos tu transferencia, aparecerán aquí para verlos en 3D y descargarlos en HD.
                </p>
              </div>
            )}
          </aside>

          {/* COLUMNA DERECHA: Pestañas humanas "Mis Números" / "Mis Compras" */}
          <section className="lg:col-span-7 space-y-4">
            <div className="inline-flex p-1 rounded-xl bg-[#0C1018] border border-white/10 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setTab('NUMBERS')}
                className={`flex-1 sm:flex-initial px-2 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  tab === 'NUMBERS'
                    ? 'bg-[#FF5A1F] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Números ({confirmedStickers.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('ORDERS')}
                className={`flex-1 sm:flex-initial px-2 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  tab === 'ORDERS'
                    ? 'bg-[#FF5A1F] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Compras ({orders.length})
              </button>
              {showVerifyTab && (
                <button
                  type="button"
                  onClick={() => setTab('VERIFY')}
                  className={`flex-1 sm:flex-initial px-2 sm:px-4 py-2 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
                    tab === 'VERIFY'
                      ? 'bg-[#FF5A1F] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Search className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  Verificar
                </button>
              )}
            </div>

            {tab === 'VERIFY' && showVerifyTab ? (
              <VerifierClient raffles={raffles} compact />
            ) : tab === 'NUMBERS' ? (
              groupedByRaffle.length === 0 ? (
                <div className="rounded-2xl bg-[#0C1018] border border-white/10 p-6 text-center space-y-2 text-sm text-slate-400">
                  {orders.length === 0 ? (
                    <>
                      <p className="text-white font-semibold">Aún no tienes números registrados.</p>
                      <Link
                        href="/#sorteos"
                        className="inline-flex items-center gap-1.5 mt-1 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white font-bold text-xs"
                      >
                        Ver Sorteos Activos
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </>
                  ) : (
                    <>
                      Aún no tienes números confirmados. Revisa tus compras pendientes arriba o en la pestaña{' '}
                      <button
                        type="button"
                        onClick={() => setTab('ORDERS')}
                        className="text-[#FF8A5C] underline cursor-pointer"
                      >
                        Mis Compras
                      </button>
                      .
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-400">
                    Haz clic en cualquier número para verlo brillar en 3D a la izquierda o descargarlo en HD.
                  </p>
                  {groupedByRaffle.map((group) => (
                    <div
                      key={group.raffleId}
                      className="rounded-2xl bg-[#0C1018] border border-white/10 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
                            {group.raffleTitle}
                          </h2>
                          <p className="text-[11px] text-emerald-300 font-medium inline-flex items-center gap-1">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            {group.entries.length}{' '}
                            {group.entries.length === 1
                              ? 'número confirmado'
                              : 'números confirmados'}
                          </p>
                        </div>
                        <Link
                          href={`/sorteo/${group.raffleSlug}`}
                          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-200"
                        >
                          Ver padrón
                          <ExternalLink className="w-3 h-3 opacity-75" />
                        </Link>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {group.entries.map(({ globalIdx, item }) => {
                          const isSelected = globalIdx === safeIdx;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => setActiveStickerIdx(globalIdx)}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-mono-num text-xs font-bold border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#FF5A1F] text-white border-orange-300 shadow-md shadow-[#FF5A1F]/25'
                                  : 'bg-[#07090E] text-slate-200 border-white/10 hover:border-white/30'
                              }`}
                            >
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor: isSelected
                                    ? '#FFFFFF'
                                    : item.spec.rarity.accent,
                                }}
                              />
                              <span>#{item.ticketNumber}</span>
                              <span className="text-[9px] uppercase tracking-wider opacity-80">
                                {item.spec.rarity.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="space-y-3">
                {[...confirmedOrders, ...pendingOrders].map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-[#0C1018] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            order.status === 'CONFIRMED'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : order.status === 'PENDING_REVIEW'
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                          }`}
                        >
                          {order.status === 'CONFIRMED' ? (
                            <BadgeCheck className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {getStatusLabel(order.status)}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {order.orderCode}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDateCL(order.createdAt)}
                        </span>
                      </div>
                      <p className="font-display text-sm sm:text-base font-bold text-white truncate">
                        {order.raffle.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {order.ticketCount} {order.ticketCount === 1 ? 'ticket' : 'tickets'}
                      </p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                      <span className="font-mono-num text-base font-bold text-amber-400">
                        {formatCLP(order.totalAmount)}
                      </span>
                      {order.status === 'AWAITING_PROOF' ? (
                        <Link
                          href={`/pedido/${order.orderCode}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] whitespace-nowrap"
                        >
                          <Upload className="w-3 h-3" />
                          Subir pago
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDetailOrder(order)}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-200 whitespace-nowrap cursor-pointer transition-colors"
                        >
                          Ver detalle
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {/* Historial de compras expiradas o rechazadas colapsable */}
                {expiredOrders.length > 0 && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setShowExpired((v) => !v)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-400 flex items-center justify-between cursor-pointer"
                    >
                      <span>
                        Ver compras expiradas o rechazadas ({expiredOrders.length})
                      </span>
                      {showExpired ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {showExpired && (
                      <div className="mt-2 space-y-2">
                        {expiredOrders.map((order) => (
                          <div
                            key={order.id}
                            className="rounded-xl bg-[#090C12] border border-white/5 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs opacity-80"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-300">
                                {order.raffle.title}
                              </span>
                              <p className="text-[11px] text-slate-500">
                                {getStatusLabel(order.status)} · {formatDateCL(order.createdAt)} ·{' '}
                                {order.orderCode}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono-num text-slate-400 font-semibold">
                                {formatCLP(order.totalAmount)}
                              </span>
                              <button
                                type="button"
                                onClick={() => setDetailOrder(order)}
                                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 cursor-pointer"
                              >
                                Detalle
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {activeItem && modalNumbers.length > 0 && (
        <DigitalStickerModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          raffleId={activeItem.raffleId}
          raffleTitle={activeItem.raffleTitle}
          raffleSlug={activeItem.raffleSlug}
          orderCode={activeItem.orderCode}
          ticketNumbers={modalNumbers}
          initialIndex={modalInitialIdx}
        />
      )}

      <OrderDetailModal
        order={detailOrder}
        onClose={() => setDetailOrder(null)}
        onSelectTicket={handleSelectTicketFromModal}
      />
    </div>
  );
}
