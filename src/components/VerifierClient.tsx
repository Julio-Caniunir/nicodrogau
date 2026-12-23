'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Clock, Loader2, Search, Ticket } from 'lucide-react';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import type { OrderWithDetails } from '@/types/domain';

export function VerifierClient({
  raffles = [],
}: {
  raffles?: Array<{ id: string; title: string }>;
}) {
  const [query, setQuery] = useState('');
  const [raffleFilter, setRaffleFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<OrderWithDetails[] | null>(null);

  async function runSearch(qValue: string, selectedRaffleId: string) {
    if (!qValue.trim()) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ q: qValue.trim() });
      if (selectedRaffleId) params.set('raffleId', selectedRaffleId);
      const res = await fetch(`/api/verify?${params.toString()}`);
      const data = (await res.json()) as { orders?: OrderWithDetails[] };
      setResults(data.orders || []);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    await runSearch(query, raffleFilter);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="space-y-3">
        {raffles.length > 0 && (
          <div>
            <label htmlFor="verify-raffle" className="block text-xs font-medium text-slate-400 mb-1.5">
              Filtrar por sorteo (opcional)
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
              className="w-full h-11 px-3.5 rounded-xl bg-[#0C1018] border border-white/15 text-sm text-white"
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

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Código (ej: ND-DEMO01), correo, RUT o número (ej: 222)..."
              className="w-full h-13 pl-12 pr-4 rounded-2xl bg-[#0C1018] border border-white/15 text-sm sm:text-base text-white placeholder:text-slate-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-13 px-7 rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Consultar
          </button>
        </div>
      </form>

      {results !== null && (
        <div className="space-y-4">
          {results.length === 0 ? (
            <div className="rounded-2xl bg-[#0C1018] border border-white/10 p-8 text-center text-sm text-slate-400">
              No encontramos pedidos o tickets asociados a esa búsqueda.
            </div>
          ) : (
            results.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-[#0C1018] border border-white/10 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs px-2.5 py-1 rounded-lg bg-white/10 text-white font-bold">
                        {order.orderCode}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'CONFIRMED'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : order.status === 'PENDING_REVIEW'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {order.status === 'CONFIRMED' ? (
                          <BadgeCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mt-2">
                      {order.raffle.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Participante: {order.user.name} ({order.user.phone}) · {formatDateCL(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-num text-lg font-bold text-amber-400">
                      {formatCLP(order.totalAmount)}
                    </p>
                    <Link
                      href={`/sorteo/${order.raffle.slug}`}
                      className="text-xs text-emerald-400 hover:underline"
                    >
                      Ver padrón de esta rifa →
                    </Link>
                  </div>
                </div>

                {order.tickets.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                    {order.tickets.map((t) => (
                      <span
                        key={t.id}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-mono-num text-xs font-bold border ${
                          t.status === 'CONFIRMED'
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        }`}
                      >
                        <Ticket className="w-3.5 h-3.5" /> #{t.number}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
