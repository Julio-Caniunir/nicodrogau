'use client';

import { useState } from 'react';
import { AlertCircle, Bell, CheckCircle2, Loader2, Mail, User } from 'lucide-react';

export function NewsletterSignupCard({
  defaultEmail = '',
  defaultName = '',
  compact = false,
}: {
  defaultEmail?: string;
  defaultName?: string;
  compact?: boolean;
}) {
  const [email, setEmail] = useState(defaultEmail);
  const [name, setName] = useState(defaultName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), name: name.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'No se pudo completar la suscripción.');
        return;
      }
      setSuccessMsg(
        data.message || '¡Listo! Te avisaremos apenas publiquemos una nueva rifa.'
      );
      if (!defaultEmail) setEmail('');
      if (!defaultName) setName('');
    } catch {
      setError('Error de conexión con el servidor. Intenta nuevamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`rounded-3xl bg-gradient-to-br from-[#0F141E] via-[#0C1018] to-[#170E11] border border-[#FF5A1F]/30 shadow-xl ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className="lg:col-span-6 space-y-3 text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/35 text-[#FF8A5C] text-[11px] font-bold uppercase tracking-wider">
            <Bell className="w-3.5 h-3.5" />
            Alertas de Nuevas Rifas
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
            Avísame cuando salga la próxima rifa
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg mx-auto lg:mx-0">
            Deja tu correo y serás de los primeros en enterarte cuando lancemos nuevos sorteos
            oficiales en <strong className="text-white">nicodograu.cl</strong>. Cero spam, baja en 1 clic.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl bg-[#07090E]/90 border border-white/10 p-4 sm:p-5 shadow-inner">
            {successMsg ? (
              <div className="space-y-3 text-center py-2">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs sm:text-sm text-emerald-200 font-medium leading-relaxed">
                  {successMsg}
                </p>
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 flex items-start gap-2 text-left">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-100/90 leading-relaxed">
                    ¿No lo ves en tu bandeja principal? Revisa{' '}
                    <strong>Spam</strong>, <strong>Correo no deseado</strong> o{' '}
                    <strong>Promociones</strong> (<strong className="text-white">contacto@nicodograu.cl</strong>).
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="nl-name"
                      className="block text-[11px] font-semibold text-slate-300"
                    >
                      Nombre <span className="text-slate-500 font-normal">(opcional)</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="nl-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Tu nombre"
                        className="w-full h-11 pl-9 pr-3.5 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white placeholder:text-slate-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="nl-email"
                      className="block text-[11px] font-semibold text-slate-300"
                    >
                      Correo electrónico <span className="text-[#FF7A45]">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="nl-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Tu correo"
                        className="w-full h-11 pl-9 pr-3.5 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white placeholder:text-slate-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer transition-all"
                >
                  {busy ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Suscribiendo...
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" />
                      Quiero que me avisen
                    </>
                  )}
                </button>

                <p className="text-[11px] text-slate-400 text-center leading-relaxed pt-0.5">
                  Remitente oficial: <span className="text-slate-200 font-medium">contacto@nicodograu.cl</span> · Si no aparece, revisa <strong className="text-amber-300">Spam o Correo no deseado</strong>.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
