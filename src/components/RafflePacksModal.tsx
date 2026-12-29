'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Sparkles, Star, Tag, Trash2, X } from 'lucide-react';
import { formatCLP } from '@/lib/format';
import type { RafflePublicSummary } from '@/types/domain';

interface PackDraft {
  uid: string;
  label: string;
  quantity: number;
  price: number;
  isFeatured: boolean;
}

function makeUid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function roundToHundred(val: number): number {
  return Math.max(100, Math.round(val / 100) * 100);
}

export function RafflePacksModal({
  raffle,
  onClose,
  onSaved,
}: {
  raffle: RafflePublicSummary | null;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const [rows, setRows] = useState<PackDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!raffle) return;
    setError(null);
    const initial: PackDraft[] =
      raffle.packs && raffle.packs.length > 0
        ? [...raffle.packs]
            .sort((a, b) => a.quantity - b.quantity)
            .map((p) => ({
              uid: p.id || makeUid(),
              label: p.label,
              quantity: p.quantity,
              price: p.price,
              isFeatured: Boolean(p.isFeatured),
            }))
        : [
            {
              uid: makeUid(),
              label: '1 Ticket',
              quantity: 1,
              price: raffle.ticketPrice,
              isFeatured: false,
            },
          ];
    setRows(initial);

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, raffle]);

  if (!raffle) return null;

  function updateRow(uid: string, patch: Partial<PackDraft>) {
    setRows((prev) =>
      prev.map((row) => {
        if (patch.isFeatured) {
          return row.uid === uid ? { ...row, ...patch, isFeatured: true } : { ...row, isFeatured: false };
        }
        return row.uid === uid ? { ...row, ...patch } : row;
      })
    );
  }

  function addRow() {
    if (!raffle || rows.length >= 12) return;
    const maxQty = rows.reduce((m, r) => Math.max(m, r.quantity || 0), 0);
    const nextQty = Math.min(raffle.totalTickets, maxQty >= 10 ? maxQty + 5 : maxQty + 1 || 1);
    setRows((prev) => [
      ...prev,
      {
        uid: makeUid(),
        label: nextQty === 1 ? '1 Ticket' : `Pack ${nextQty} Tickets`,
        quantity: nextQty,
        price: Math.round(nextQty * raffle.ticketPrice),
        isFeatured: false,
      },
    ]);
  }

  function removeRow(uid: string) {
    setRows((prev) => prev.filter((r) => r.uid !== uid));
  }

  function applySuggested() {
    if (!raffle) return;
    const base = raffle.ticketPrice;
    const candidates = [
      { qty: 1, label: '1 Ticket', mult: 1, featured: false },
      { qty: 2, label: 'Pack 2 Tickets', mult: 0.9, featured: false },
      { qty: 5, label: 'Pack 5 Tickets', mult: 0.85, featured: true },
      { qty: 10, label: 'Pack 10 Tickets', mult: 0.8, featured: false },
    ].filter((c) => c.qty <= raffle.totalTickets);

    setRows(
      candidates.map((c) => ({
        uid: makeUid(),
        label: c.label,
        quantity: c.qty,
        price: c.qty === 1 ? base : roundToHundred(base * c.qty * c.mult),
        isFeatured: c.featured,
      }))
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!raffle) return;
    setError(null);
    if (rows.length === 0) {
      setError('Agrega al menos 1 pack o precio por cantidad.');
      return;
    }

    const seen = new Set<number>();
    for (const r of rows) {
      if (!r.quantity || r.quantity < 1 || r.quantity > raffle.totalTickets) {
        setError(`Revisa la cantidad (entre 1 y ${raffle.totalTickets}).`);
        return;
      }
      if (seen.has(r.quantity)) {
        setError(`Tienes repetida la cantidad ${r.quantity}. Deja solo un precio por cantidad.`);
        return;
      }
      if (!r.price || r.price < 100) {
        setError(`El precio para ${r.quantity} ticket(s) debe ser al menos $100 CLP.`);
        return;
      }
      seen.add(r.quantity);
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/raffles/${raffle.id}/packs`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packs: rows.map((r) => ({
            label: r.label.trim() || `${r.quantity} ${r.quantity === 1 ? 'Ticket' : 'Tickets'}`,
            quantity: Math.round(r.quantity),
            price: Math.round(r.price),
            isFeatured: r.isFeatured,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudieron guardar los precios.');
        return;
      }
      await onSaved(data.message || 'Precios por cantidad actualizados correctamente.');
      onClose();
    } catch {
      setError('Error de conexión al guardar los packs.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Precios y packs de ${raffle.title}`}
      onClick={onClose}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl overflow-hidden"
      >
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#090C12] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FF7A45]">
              <Tag className="w-3.5 h-3.5 shrink-0" />
              Precios por Cantidad (Packs)
            </p>
            <h3 className="font-display text-base sm:text-lg font-bold text-white truncate mt-0.5">
              {raffle.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Valor base: <strong className="text-slate-200">{formatCLP(raffle.ticketPrice)} c/u</strong> · Aplica automático tanto en Packs Rápidos como en Grilla Manual.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="shrink-0 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Barra de acciones rápidas */}
        <div className="px-5 py-3 border-b border-white/10 bg-[#080B12] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={applySuggested}
            className="h-8 px-3 rounded-lg bg-[#FF5A1F]/15 hover:bg-[#FF5A1F]/25 border border-[#FF5A1F]/35 text-[11px] font-bold text-[#FF8A5C] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Sugerir promos (1, 2, 5, 10)
          </button>
          <button
            type="button"
            disabled={rows.length >= 12}
            onClick={addRow}
            className="h-8 px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            Agregar pack
          </button>
        </div>

        {/* Lista editable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {rows.map((row) => {
            const regularTotal = Math.max(0, (row.quantity || 0) * raffle.ticketPrice);
            const unitPrice = row.quantity > 0 ? Math.round((row.price || 0) / row.quantity) : 0;
            const discountPct =
              regularTotal > 0 && row.price < regularTotal
                ? Math.round(((regularTotal - row.price) / regularTotal) * 100)
                : 0;

            return (
              <div
                key={row.uid}
                className={`rounded-2xl p-3.5 border space-y-3 transition-colors ${
                  row.isFeatured
                    ? 'bg-[#FF5A1F]/[0.06] border-[#FF5A1F]/45'
                    : 'bg-[#07090E] border-white/10'
                }`}
              >
                <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end">
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Cantidad
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={raffle.totalTickets}
                      required
                      value={row.quantity}
                      onChange={(e) => {
                        const qty = Number(e.target.value);
                        updateRow(row.uid, { quantity: qty });
                      }}
                      className="w-full h-10 px-2.5 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm font-mono-num text-white"
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-4">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Precio total CLP
                    </label>
                    <input
                      type="number"
                      min={100}
                      step={50}
                      required
                      value={row.price}
                      onChange={(e) => updateRow(row.uid, { price: Number(e.target.value) })}
                      className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm font-mono-num font-bold text-[#FF7A45]"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-4">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Nombre visible
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      required
                      value={row.label}
                      onChange={(e) => updateRow(row.uid, { label: e.target.value })}
                      placeholder={`Pack ${row.quantity} Tickets`}
                      className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-xs sm:text-sm text-white"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-2 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateRow(row.uid, { isFeatured: !row.isFeatured })}
                      title={row.isFeatured ? 'Quitar destacado' : 'Marcar como Más Popular'}
                      className={`h-10 w-10 rounded-xl border inline-flex items-center justify-center cursor-pointer transition-colors ${
                        row.isFeatured
                          ? 'bg-[#FF5A1F] border-[#FF5A1F] text-white'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-400 hover:text-amber-300'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${row.isFeatured ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      disabled={rows.length <= 1}
                      onClick={() => removeRow(row.uid)}
                      title="Eliminar pack"
                      className="h-10 w-10 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 inline-flex items-center justify-center cursor-pointer disabled:opacity-30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-white/5">
                  <span className="text-slate-400 font-mono-num">
                    Sale a <strong className="text-white">{formatCLP(unitPrice)}</strong> por número
                  </span>
                  <div className="flex items-center gap-2">
                    {discountPct > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold text-[10px]">
                        -{discountPct}% ahorro
                      </span>
                    )}
                    {row.isFeatured && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FF5A1F]/20 border border-[#FF5A1F]/40 text-[#FF8A5C] font-bold text-[10px]">
                        Destacado
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}
        </div>

        {/* Footer fijo */}
        <div className="px-5 py-4 border-t border-white/10 bg-[#090C12] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] px-6 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 studio-glow cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Guardar Precios
          </button>
        </div>
      </form>
    </div>
  );
}
