'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, Bell, BellRing, CheckCircle2, Loader2, Mail, X } from 'lucide-react';
import { formatDateCL } from '@/lib/format';

export function RaffleReminderButton({
  raffleSlug,
  raffleTitle,
  drawDate,
  defaultEmail = '',
  defaultName = '',
  variant = 'full',
}: {
  raffleSlug: string;
  raffleTitle: string;
  drawDate: string;
  defaultEmail?: string;
  defaultName?: string;
  variant?: 'compact' | 'full';
}) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState(defaultEmail);
  const [name, setName] = useState(defaultName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (defaultEmail && !email) setEmail(defaultEmail);
    if (defaultName && !name) setName(defaultName);
  }, [defaultEmail, defaultName, email, name]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/raffles/${raffleSlug}/remind`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), name: name.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'No se pudo activar el recordatorio.');
        return;
      }
      setSubscribed(true);
      setSuccessMsg(data.message || '¡Listo! Te avisaremos por correo cuando sea el sorteo.');
    } catch {
      setError('Error de conexión. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Avísame por correo cuando sea el sorteo"
          className={`min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
            subscribed
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-white/5 hover:bg-[#FF5A1F]/15 border-white/10 hover:border-[#FF5A1F]/40 text-slate-200 hover:text-[#FF8A5C]'
          }`}
        >
          {subscribed ? (
            <BellRing className="w-3.5 h-3.5" />
          ) : (
            <Bell className="w-3.5 h-3.5 text-[#FF7A45]" />
          )}
          <span className="sr-only sm:not-sr-only">
            {subscribed ? 'Listo' : 'Avísame'}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`w-full min-h-[42px] px-4 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            subscribed
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-white/5 hover:bg-[#FF5A1F]/15 border-white/15 hover:border-[#FF5A1F]/45 text-slate-200 hover:text-white'
          }`}
        >
          {subscribed ? (
            <>
              <BellRing className="w-4 h-4 text-emerald-400 shrink-0" />
              Aviso activado para este sorteo
            </>
          ) : (
            <>
              <Bell className="w-4 h-4 text-[#FF7A45] shrink-0" />
              Avísame cuando sea el sorteo
            </>
          )}
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Activar recordatorio del sorteo"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#0C1018] border border-white/15 p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF7A45]">
                  <Mail className="w-3.5 h-3.5" />
                  Recordatorio por correo
                </p>
                <h3 className="font-display text-lg font-bold text-white leading-snug">
                  Avísame cuando sea el sorteo
                </h3>
                <p className="text-xs text-slate-400">
                  {raffleTitle} · <span className="text-slate-200">{formatDateCL(drawDate)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="h-8 w-8 rounded-lg bg-white/5 hover:bg-rose-500/25 border border-white/10 text-slate-300 hover:text-rose-200 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {successMsg ? (
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-3 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm text-emerald-200 font-medium">{successMsg}</p>
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-left flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] sm:text-xs text-amber-100/90 leading-relaxed">
                    <strong>¿No ves el correo?</strong> Revisa tu carpeta de{' '}
                    <strong>Spam</strong>, <strong>Correo no deseado</strong> o{' '}
                    <strong>Promociones</strong> (remitente:{' '}
                    <strong className="text-white">contacto@nicodograu.cl</strong>).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="min-h-[40px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Tu correo electrónico *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tucorreo@gmail.com"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#07090E] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Tu nombre (opcional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Matías"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#07090E] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF5A1F]"
                  />
                </div>

                {error && (
                  <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Activando aviso...
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" />
                      Activar aviso por correo
                    </>
                  )}
                </button>
                <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                  Solo te escribiremos para avisarte del sorteo y resultado oficial. Si no lo ves, revisa <strong className="text-amber-300">Spam o Correo no deseado</strong>.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
