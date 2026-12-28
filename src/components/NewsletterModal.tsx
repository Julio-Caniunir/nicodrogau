'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BellOff,
  Check,
  Copy,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatDateCL } from '@/lib/format';
import type { NewsletterSubscriberRecord } from '@/types/domain';

export function NewsletterModal({
  open,
  isSuperAdmin,
  onClose,
  onCountChange,
}: {
  open: boolean;
  isSuperAdmin: boolean;
  onClose: () => void;
  onCountChange: (activeCount: number) => void;
}) {
  const [items, setItems] = useState<NewsletterSubscriberRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function loadSubscribers() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/newsletter');
      const data = (await res.json().catch(() => ({}))) as {
        subscribers?: NewsletterSubscriberRecord[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'No se pudo cargar la lista de suscriptores.');
        return;
      }
      const list = data.subscribers || [];
      setItems(list);
      onCountChange(list.filter((s) => s.isActive).length);
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setFilter('ALL');
    void loadSubscribers();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((s) => {
      if (filter === 'ACTIVE' && !s.isActive) return false;
      if (filter === 'INACTIVE' && s.isActive) return false;
      if (!q) return true;
      return (
        s.email.toLowerCase().includes(q) ||
        (s.name || '').toLowerCase().includes(q)
      );
    });
  }, [filter, items, query]);

  const activeCount = useMemo(() => items.filter((s) => s.isActive).length, [items]);
  const inactiveCount = items.length - activeCount;

  async function handleToggle(sub: NewsletterSubscriberRecord) {
    setBusyId(sub.id);
    setError(null);
    try {
      const nextActive = !sub.isActive;
      const res = await fetch(`/api/admin/newsletter/${sub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudo actualizar el estado.');
        return;
      }
      const next = items.map((s) =>
        s.id === sub.id ? { ...s, isActive: nextActive } : s
      );
      setItems(next);
      onCountChange(next.filter((s) => s.isActive).length);
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(sub: NewsletterSubscriberRecord) {
    if (
      !window.confirm(
        `¿Eliminar permanentemente a "${sub.email}" de la lista de nuevas rifas?`
      )
    ) {
      return;
    }
    setBusyId(sub.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/newsletter/${sub.id}`, {
        method: 'DELETE',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudo eliminar el suscriptor.');
        return;
      }
      const next = items.filter((s) => s.id !== sub.id);
      setItems(next);
      onCountChange(next.filter((s) => s.isActive).length);
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopy(sub: NewsletterSubscriberRecord) {
    try {
      await navigator.clipboard.writeText(sub.email);
      setCopiedId(sub.id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignorar si el navegador bloquea el portapapeles
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Gestionar suscriptores de nuevas rifas"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/10 bg-[#090C12] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#FF7A45] shrink-0" />
              Lista Global de Nuevas Rifas
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Da de baja, reactiva o elimina correos manualmente si alguien te lo pide.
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

        <div className="p-4 sm:p-5 border-b border-white/10 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['ALL', `Todos (${items.length})`],
                ['ACTIVE', `Activos (${activeCount})`],
                ['INACTIVE', `De baja (${inactiveCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`h-8 px-3 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  filter === key
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => void loadSubscribers()}
              disabled={loading}
              title="Actualizar lista"
              className="ml-auto h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por correo o nombre..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#07090E] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-xs sm:text-sm text-white placeholder:text-slate-500"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/5">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 inline-flex w-full items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#FF7A45]" />
              Cargando suscriptores...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-xs sm:text-sm text-slate-400">
              No hay correos para mostrar con este filtro.
            </div>
          ) : (
            filtered.map((sub) => (
              <div
                key={sub.id}
                className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02]"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs sm:text-sm font-semibold text-white break-all">
                      {sub.email}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
                        sub.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                          : 'bg-white/5 text-slate-400 border-white/15'
                      }`}
                    >
                      {sub.isActive ? 'Activo' : 'De baja'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {sub.name ? `${sub.name} · ` : ''}
                    {formatDateCL(sub.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    type="button"
                    onClick={() => void handleCopy(sub)}
                    title="Copiar correo"
                    className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === sub.id ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === sub.id}
                    onClick={() => void handleToggle(sub)}
                    className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                      sub.isActive
                        ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/35 text-amber-200'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/35 text-emerald-300'
                    }`}
                  >
                    <BellOff className="w-3 h-3 shrink-0" />
                    {sub.isActive ? 'Dar de baja' : 'Reactivar'}
                  </button>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      disabled={busyId === sub.id}
                      onClick={() => void handleDelete(sub)}
                      title="Eliminar permanentemente"
                      className="h-8 px-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-[11px] font-semibold text-rose-300 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3 h-3 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
