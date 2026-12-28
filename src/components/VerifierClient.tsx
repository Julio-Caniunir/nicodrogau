'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Loader2,
  Search,
  Ticket,
  Upload,
} from 'lucide-react';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import type { OrderWithDetails } from '@/types/domain';

function renderStatusBadge(status: OrderWithDetails['status']) {
  if (status === 'CONFIRMED') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
        <BadgeCheck className="w-3 h-3" />
        {getStatusLabel(status)}
      </span>
    );
  }
  if (status === 'PENDING_REVIEW') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
        <Clock className="w-3 h-3" />
        {getStatusLabel(status)}
      </span>
    );
  }
  if (status === 'AWAITING_PROOF') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
        <Clock className="w-3 h-3" />
        {getStatusLabel(status)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
      <Clock className="w-3 h-3" />
      {getStatusLabel(status)}
    </span>
  );
}

export function VerifierClient({
  raffles = [],
  compact = false,
}: {
  raffles?: Array<{ id: string; title: string }>;
  compact?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [raffleFilter, setRaffleFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<OrderWithDetails[] | null>(null);
  const [showInactive, setShowInactive] = useState(false);

  async function runSearch(qValue: string, selectedRaffleId: string) {
    const trimmed = qValue.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setShowInactive(false);
    try {
      const params = new URLSearchParams({ q: trimmed });
      if (selectedRaffleId) params.set('raffleId', selectedRaffleId);
      const res = await fetch(`/api/verify?${params.toString()}`);
      const data = (await res.json()) as { orders?: OrderWithDetails[]; error?: string };
      if (!res.ok) {
        setError(data.error || 'No pudimos completar la consulta. Intenta nuevamente.');
        setResults([]);
        return;
      }
      setResults(data.orders || []);
    } catch {
      setError('Error de conexión al consultar. Intenta en unos segundos.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    await runSearch(query, raffleFilter);
  }

  const activeResults = useMemo(
    () =>
      (results ?? []).filter(
        (o) =>
          o.status === 'CONFIRMED' ||
          o.status === 'PENDING_REVIEW' ||
          o.status === 'AWAITING_PROOF'
      ),
    [results]
  );

  const inactiveResults = useMemo(
    () => (results ?? []).filter((o) => o.status === 'EXPIRED' || o.status === 'REJECTED'),
    [results]
  );

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSearch}
        className={`rounded-2xl bg-[#0C1018] border border-white/10 ${
          compact ? 'p-4' : 'p-4 sm:p-5'
        } space-y-3`}
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="verify-search"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pedido, correo, RUT o N° ticket"
              aria-label="Buscar ticket o pedido"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#07090E] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white placeholder:text-slate-500 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="h-12 px-5 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:bg-none disabled:bg-white/10 disabled:text-slate-300 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow disabled:shadow-none cursor-pointer transition-all shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Buscar
          </button>
        </div>

        {raffles.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label htmlFor="verify-raffle" className="text-[11px] font-medium text-slate-400 shrink-0">
              Filtrar por sorteo:
            </label>
            <select
              id="verify-raffle"
              value={raffleFilter}
              onChange={(e) => {
                const next = e.target.value;
                setRaffleFilter(next);
                if (query.trim()) {
                  void runSearch(query, next);
                }
              }}
              className="w-full sm:max-w-xs h-9 px-3 rounded-lg bg-[#07090E] border border-white/10 text-xs text-slate-200 focus:border-[#FF5A1F] focus:outline-none"
            >
              <option value="">Todos los sorteos</option>
              {raffles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </form>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {results === null ? (
        <div className="rounded-2xl bg-[#0C1018]/60 border border-dashed border-white/10 p-5 text-center space-y-2.5">
          <p className="text-xs font-medium text-slate-300">
            Puedes buscar cualquier participación ingresando:
          </p>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 text-[11px]">
            <span className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 font-mono-num">
              Código: ND-XXXX
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300">
              Correo electrónico
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300">
              RUT
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 font-mono-num">
              N° Ticket: 0222
            </span>
          </div>
        </div>
      ) : results.length === 0 && !error ? (
        <div className="rounded-2xl bg-[#0C1018] border border-white/10 p-7 text-center space-y-1.5">
          <Ticket className="w-7 h-7 text-slate-500 mx-auto" />
          <p className="text-sm font-semibold text-white">Sin resultados para &ldquo;{query.trim()}&rdquo;</p>
          <p className="text-xs text-slate-400">
            Revisa que el código, correo, RUT o número esté bien escrito, o cambia el filtro de sorteo.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeResults.length > 0 && (
            <p className="text-xs text-slate-400 px-1">
              Mostrando{' '}
              <strong className="text-white">
                {activeResults.length}{' '}
                {activeResults.length === 1 ? 'resultado vigente' : 'resultados vigentes'}
              </strong>
            </p>
          )}

          {activeResults.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl bg-[#0C1018] border border-white/10 hover:border-white/20 transition-colors p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {renderStatusBadge(order.status)}
                    <span className="font-mono-num text-[11px] text-slate-400 font-semibold">
                      {order.orderCode}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatDateCL(order.createdAt)}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
                    {order.raffle.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate">
                    {order.user.name}
                    {order.user.phone ? ` · ${order.user.phone}` : ''}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <span className="font-mono-num text-base font-bold text-amber-400">
                    {formatCLP(order.totalAmount)}
                  </span>
                  {(order.status === 'AWAITING_PROOF' || order.status === 'PENDING_REVIEW') && (
                    <Link
                      href={`/pedido/${order.orderCode}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] whitespace-nowrap"
                    >
                      <Upload className="w-3 h-3" />
                      {order.status === 'AWAITING_PROOF' ? 'Subir pago' : 'Ver estado'}
                    </Link>
                  )}
                  <Link
                    href={`/sorteo/${order.raffle.slug}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-200 whitespace-nowrap"
                  >
                    Padrón
                    <ExternalLink className="w-3 h-3 opacity-75" />
                  </Link>
                </div>
              </div>

              {order.tickets.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-white/10">
                  {order.tickets.map((t) => (
                    <span
                      key={t.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold border ${
                        t.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      <Ticket className="w-3 h-3" />#{t.number}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}

          {inactiveResults.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowInactive((v) => !v)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 text-xs font-semibold text-slate-400 flex items-center justify-between cursor-pointer"
              >
                <span>
                  Ver resultados expirados o rechazados ({inactiveResults.length})
                </span>
                {showInactive ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              {showInactive && (
                <div className="mt-2 space-y-2">
                  {inactiveResults.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl bg-[#090C12] border border-white/5 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs opacity-75"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-300">{order.raffle.title}</span>
                        <p className="text-[11px] text-slate-500">
                          {getStatusLabel(order.status)} · {formatDateCL(order.createdAt)} ·{' '}
                          {order.orderCode}
                        </p>
                      </div>
                      <span className="font-mono-num text-slate-400 font-semibold">
                        {formatCLP(order.totalAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
