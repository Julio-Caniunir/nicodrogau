'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Dices,
  Grid3X3,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { formatCLP } from '@/lib/format';
import { formatRut, validateChileanRut } from '@/lib/rut';
import type { RafflePublicSummary, SafeUser } from '@/types/domain';

interface OccupiedItem {
  number: string;
  status: 'RESERVED' | 'CONFIRMED';
}

export function RaffleBuyerClient({
  raffle,
  occupied,
  currentUser,
}: {
  raffle: RafflePublicSummary;
  occupied: OccupiedItem[];
  currentUser: SafeUser | null;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<'PACKS' | 'GRID'>(
    raffle.selectionMode === 'MANUAL' ? 'GRID' : 'PACKS'
  );
  const [selectedPackId, setSelectedPackId] = useState<string | null>(
    raffle.packs.find((p) => p.isFeatured)?.id || raffle.packs[0]?.id || null
  );
  const [customRandomQty, setCustomRandomQty] = useState<number>(1);
  const [selectedNumbers, setSelectedNumbers] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [numberSearch, setNumberSearch] = useState('');

  // Datos del comprador
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [rut, setRut] = useState(currentUser?.rut || '');
  const [password, setPassword] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const occupiedMap = useMemo(() => {
    const map = new Map<string, 'RESERVED' | 'CONFIRMED'>();
    for (const item of occupied) map.set(item.number, item.status);
    return map;
  }, [occupied]);

  const pageSize = 100;
  const totalPages = Math.ceil(raffle.totalTickets / pageSize);

  const visibleNumbers = useMemo(() => {
    const query = numberSearch.trim();
    if (query) {
      const matches: string[] = [];
      for (let i = 0; i < raffle.totalTickets; i += 1) {
        const formatted = String(i).padStart(raffle.numberPadding, '0');
        if (formatted.includes(query)) {
          matches.push(formatted);
          if (matches.length >= 100) break;
        }
      }
      return matches;
    }

    const start = page * pageSize;
    const end = Math.min(raffle.totalTickets, start + pageSize);
    const list: string[] = [];
    for (let i = start; i < end; i += 1) {
      list.push(String(i).padStart(raffle.numberPadding, '0'));
    }
    return list;
  }, [numberSearch, page, raffle.numberPadding, raffle.totalTickets]);

  function toggleGridNumber(num: string) {
    if (occupiedMap.has(num)) return;
    setSelectedNumbers((prev) => {
      if (prev.includes(num)) return prev.filter((n) => n !== num);
      if (prev.length >= 50) return prev;
      return [...prev, num].sort();
    });
  }

  const activePack = raffle.packs.find((p) => p.id === selectedPackId) || null;

  const estimatedTotal = useMemo(() => {
    if (mode === 'GRID') {
      const matchedPack = raffle.packs.find((p) => p.quantity === selectedNumbers.length);
      return matchedPack ? matchedPack.price : selectedNumbers.length * raffle.ticketPrice;
    }
    if (selectedPackId && activePack) return activePack.price;
    const matched = raffle.packs.find((p) => p.quantity === customRandomQty);
    return matched ? matched.price : customRandomQty * raffle.ticketPrice;
  }, [activePack, customRandomQty, mode, raffle.packs, raffle.ticketPrice, selectedNumbers.length, selectedPackId]);

  const estimatedCount = useMemo(() => {
    if (mode === 'GRID') return selectedNumbers.length;
    if (selectedPackId && activePack) return activePack.quantity;
    return customRandomQty;
  }, [activePack, customRandomQty, mode, selectedNumbers.length, selectedPackId]);

  async function handleReserve(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (raffle.status !== 'ACTIVE') {
      setError('Esta rifa no está recibiendo nuevas reservas en este momento.');
      return;
    }

    if (mode === 'GRID' && selectedNumbers.length === 0) {
      setError('Selecciona al menos 1 número disponible de la grilla.');
      return;
    }

    if (!currentUser && !validateChileanRut(rut)) {
      setError('Ingresa un RUT chileno válido (ej: 12.345.678-9).');
      return;
    }

    if (!acceptedTerms) {
      setError(
        'Debes aceptar los Términos y Condiciones, Bases del Sorteo y la Política de Privacidad antes de reservar.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        mode === 'GRID'
          ? {
              raffleId: raffle.id,
              selectedNumbers,
              acceptedTerms,
              website: websiteTrap,
              buyer: { name, email, phone, rut, password: password || undefined },
            }
          : {
              raffleId: raffle.id,
              packId: selectedPackId,
              randomQuantity: selectedPackId ? undefined : customRandomQty,
              acceptedTerms,
              website: websiteTrap,
              buyer: { name, email, phone, rut, password: password || undefined },
            };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { order?: { orderCode: string }; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || 'No se pudo completar la reserva.');
        setSubmitting(false);
        return;
      }

      router.push(`/pedido/${data.order.orderCode}`);
    } catch {
      setError('Error de conexión al reservar tus tickets.');
      setSubmitting(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start pb-24 lg:pb-0">
      {/* COLUMNA IZQUIERDA (7 cols): SELECTOR UNIFICADO DE PACKS O GRILLA */}
      <div className="lg:col-span-7 rounded-3xl bg-[#0C1018] border border-white/10 overflow-hidden">
        {raffle.selectionMode === 'BOTH' && (
          <div className="p-2 bg-[#080B11] border-b border-white/10 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setMode('PACKS')}
              className={`min-h-[42px] px-3 sm:px-4 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                mode === 'PACKS'
                  ? 'bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white shadow-lg shadow-[#FF5A1F]/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Dices className="w-4 h-4 shrink-0" />
              <span>Packs Rápidos</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('GRID')}
              className={`min-h-[42px] px-3 sm:px-4 rounded-2xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                mode === 'GRID'
                  ? 'bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white shadow-lg shadow-[#FF5A1F]/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Grid3X3 className="w-4 h-4 shrink-0" />
              <span>Elegir en Grilla</span>
            </button>
          </div>
        )}

        {mode === 'PACKS' && raffle.selectionMode !== 'MANUAL' && (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Elige tu Pack de Stickers + Números
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Asignación instantánea y única al generar tu reserva.
                </p>
              </div>
              <span className="text-[11px] font-mono-num px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                Valor unitario: {formatCLP(raffle.ticketPrice)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {raffle.packs.map((pack) => {
                const active = selectedPackId === pack.id;
                const normalPrice = pack.quantity * raffle.ticketPrice;
                const savings = normalPrice - pack.price;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setSelectedPackId(pack.id)}
                    className={`relative text-left p-3.5 sm:p-4 rounded-2xl border flex flex-col justify-between gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FF5A1F]/15 border-[#FF5A1F] shadow-lg shadow-[#FF5A1F]/15'
                        : 'bg-white/[0.025] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display text-sm sm:text-base font-bold text-white leading-tight">
                        {pack.label}
                      </span>
                      {pack.isFeatured && (
                        <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#FF5A1F] text-white text-[9px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" /> Top
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-1 pt-1 border-t border-white/10">
                      <span className="font-mono-num text-base sm:text-lg font-bold text-[#FF7A45]">
                        {formatCLP(pack.price)}
                      </span>
                      {savings > 0 ? (
                        <span className="text-[10px] sm:text-xs text-emerald-400 font-semibold">
                          Ahorras {formatCLP(savings)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          {pack.quantity} {pack.quantity === 1 ? 'ticket' : 'tickets'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#080B11] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-white">¿Otra cantidad?</p>
                <p className="text-[11px] text-slate-400">De 1 a 100 números aleatorios</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPackId(null);
                    setCustomRandomQty((q) => Math.max(1, q - 1));
                  }}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 cursor-pointer"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={selectedPackId ? activePack?.quantity || 1 : customRandomQty}
                  onChange={(e) => {
                    setSelectedPackId(null);
                    setCustomRandomQty(Math.min(100, Math.max(1, Number(e.target.value) || 1)));
                  }}
                  className="w-16 h-9 rounded-xl bg-[#06090F] border border-white/15 text-center font-mono-num text-sm font-bold text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPackId(null);
                    setCustomRandomQty((q) => Math.min(100, (selectedPackId ? activePack?.quantity || 1 : q) + 1));
                  }}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === 'GRID' && raffle.selectionMode !== 'RANDOM' && (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Grilla de Números Disponibles
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Toca los números que quieras apartar (máximo 50 por pedido).
                </p>
              </div>
              <div className="relative w-full sm:w-52">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={numberSearch}
                  onChange={(e) => setNumberSearch(e.target.value)}
                  placeholder="Buscar ej: 077..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#06090F] border border-white/15 text-sm font-mono-num text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-[#141B2B] border border-white/15" /> Disponible
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-[#FF5A1F]" /> Tu selección
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-500/20 border border-amber-500/50" />{' '}
                Reservado
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/50" />{' '}
                Confirmado
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
              {visibleNumbers.map((num) => {
                const occ = occupiedMap.get(num);
                const selected = selectedNumbers.includes(num);
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={Boolean(occ)}
                    onClick={() => toggleGridNumber(num)}
                    className={`min-h-[40px] rounded-xl font-mono-num text-xs font-bold transition-all ${
                      occ === 'CONFIRMED'
                        ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-300/60 cursor-not-allowed line-through'
                        : occ === 'RESERVED'
                          ? 'bg-amber-500/15 border border-amber-500/35 text-amber-300/60 cursor-not-allowed'
                          : selected
                            ? 'bg-[#FF5A1F] text-white border border-orange-300 scale-[1.03] shadow-md shadow-[#FF5A1F]/25 cursor-pointer'
                            : 'bg-[#121826] border border-white/10 text-slate-200 hover:border-[#FF5A1F]/60 hover:text-white cursor-pointer'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>

            {!numberSearch && totalPages > 1 && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Anterior
                </button>
                <span className="font-mono-num text-xs text-slate-400">
                  Bloque {page + 1} de {totalPages} (
                  {String(page * pageSize).padStart(raffle.numberPadding, '0')}–
                  {String(
                    Math.min(raffle.totalTickets - 1, (page + 1) * pageSize - 1)
                  ).padStart(raffle.numberPadding, '0')}
                  )
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* COLUMNA DERECHA (5 cols): CHECKOUT DE RESERVA */}
      <div id="checkout-box" className="lg:col-span-5 lg:sticky lg:top-20 scroll-mt-20">
        <form
          onSubmit={handleReserve}
          className="rounded-3xl bg-[#0C1018] border border-white/10 p-4 sm:p-5 space-y-3.5 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Resumen de Reserva</p>
              <p className="font-display text-xl font-bold text-white mt-0.5">
                {estimatedCount} {estimatedCount === 1 ? 'Ticket' : 'Tickets'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-400">Total a transferir</p>
              <p className="font-mono-num text-2xl font-bold text-[#FF7A45]">
                {formatCLP(estimatedTotal)}
              </p>
            </div>
          </div>

          {mode === 'GRID' && selectedNumbers.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Números seleccionados ({selectedNumbers.length}):</p>
              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                {selectedNumbers.map((num) => (
                  <span
                    key={num}
                    className="px-2.5 py-1 rounded-lg bg-[#FF5A1F]/15 border border-[#FF5A1F]/40 font-mono-num text-xs font-bold text-[#FF7A45]"
                  >
                    #{num}
                  </span>
                ))}
              </div>
            </div>
          )}

          {currentUser ? (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-1 text-sm">
              <p className="font-semibold text-emerald-300 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Comprando como {currentUser.name}
              </p>
              <p className="text-xs text-slate-300">
                {currentUser.email} · {currentUser.phone}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-[11px] text-slate-400">
                Tus datos asocian tus tickets y permiten verificar tu compra:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="buyer-name" className="block text-xs font-medium text-slate-300 mb-1">
                    Nombre completo *
                  </label>
                  <input
                    id="buyer-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Matías Rojas"
                    className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="buyer-rut" className="block text-xs font-medium text-slate-300 mb-1">
                    RUT *
                  </label>
                  <input
                    id="buyer-rut"
                    required
                    value={rut}
                    onChange={(e) => setRut(formatRut(e.target.value))}
                    placeholder="12.345.678-9"
                    className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm font-mono-num text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="buyer-email" className="block text-xs font-medium text-slate-300 mb-1">
                    Correo electrónico *
                  </label>
                  <input
                    id="buyer-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.cl"
                    className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="buyer-phone" className="block text-xs font-medium text-slate-300 mb-1">
                    WhatsApp / Teléfono *
                  </label>
                  <input
                    id="buyer-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+56 9 1234 5678"
                    className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="buyer-pass" className="block text-xs font-medium text-slate-300 mb-1">
                  Clave para tu cuenta (opcional)
                </label>
                <input
                  id="buyer-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mín. 6 caracteres"
                  className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Campo trampa invisible anti-bot */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={websiteTrap}
            onChange={(e) => setWebsiteTrap(e.target.value)}
            className="hidden"
          />

          <label
            htmlFor="accept-legal-terms"
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-[11px] leading-relaxed cursor-pointer transition-colors ${
              acceptedTerms
                ? 'bg-[#FF5A1F]/10 border-[#FF5A1F]/45 text-slate-200'
                : error && !acceptedTerms
                  ? 'bg-rose-500/10 border-rose-500/50 text-rose-200'
                  : 'bg-[#06090F] border-white/15 text-slate-300 hover:border-white/30'
            }`}
          >
            <input
              id="accept-legal-terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (e.target.checked && error?.includes('Bases del Sorteo')) {
                  setError(null);
                }
              }}
              className="mt-0.5 h-4 w-4 rounded border-white/25 bg-[#0C1018] accent-[#FF5A1F] shrink-0 cursor-pointer"
            />
            <span>
              Acepto los{' '}
              <Link
                href="/bases"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-[#FF7A45] underline hover:text-orange-300"
              >
                Términos, Condiciones y Bases del Sorteo
              </Link>{' '}
              y la{' '}
              <Link
                href="/privacidad"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-[#FF7A45] underline hover:text-orange-300"
              >
                Política de Privacidad
              </Link>
              . Entiendo que adquiero un Sticker Digital + número nominativo sujeto a validación de
              transferencia y sin derecho a retracto.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || raffle.status !== 'ACTIVE' || estimatedCount === 0}
            className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-base inline-flex items-center justify-center gap-2 studio-glow transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Apartando números...
              </>
            ) : (
              <>
                <Ticket className="w-5 h-5" />
                Reservar y Ver Datos de Transferencia
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            Reserva protegida por {raffle.reservationMinutes} min · Incluye Sticker Digital Oficial + Ticket.
          </p>
        </form>
      </div>

      {/* BARRA FLOTANTE STICKY EN MOVIL */}
      {raffle.status === 'ACTIVE' && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-panel border-t border-white/15 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-slate-400">
              {estimatedCount} {estimatedCount === 1 ? 'ticket' : 'tickets'}
            </p>
            <p className="font-mono-num text-lg font-bold text-[#FF7A45] leading-tight">
              {formatCLP(estimatedTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('checkout-box')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white font-bold text-sm shrink-0 studio-glow cursor-pointer"
          >
            {estimatedCount === 0 ? 'Elige números' : 'Ir a Reservar →'}
          </button>
        </div>
      )}
    </div>
  );
}
