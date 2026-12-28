'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, UserPlus } from 'lucide-react';
import { isAdminRole } from '@/lib/roles';
import { formatRut, validateChileanRut } from '@/lib/rut';

export function AuthForm({ redirectTo = '/mis-tickets' }: { redirectTo?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyPendingEmail, setVerifyPendingEmail] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);

  async function handleResend(targetEmail: string) {
    setResending(true);
    setResendFeedback(null);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setResendFeedback(data.error || 'No se pudo reenviar el correo.');
        return;
      }
      setResendFeedback(
        data.message || 'Reenviamos el enlace de confirmación. Revisa también Spam.'
      );
    } catch {
      setResendFeedback('Error de conexión al reenviar el correo.');
    } finally {
      setResending(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResendFeedback(null);

    if (tab === 'REGISTER' && !validateChileanRut(rut)) {
      setError('Ingresa un RUT chileno válido (ej: 12.345.678-9).');
      return;
    }

    setLoading(true);
    try {
      const endpoint = tab === 'LOGIN' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        tab === 'LOGIN'
          ? { email, password }
          : { name, email, phone, rut, password, website: websiteTrap };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        user?: { role: string };
        requiresVerification?: boolean;
        code?: string;
        email?: string;
        message?: string;
        error?: string;
      };

      if (tab === 'REGISTER' && res.ok && data.requiresVerification) {
        setVerifyPendingEmail(data.email || email.trim().toLowerCase());
        setVerifyMessage(
          data.message ||
            '¡Cuenta creada! Confirma el enlace que enviamos a tu correo para poder iniciar sesión.'
        );
        setLoading(false);
        return;
      }

      if (!res.ok || !data.user) {
        if (data.code === 'EMAIL_NOT_VERIFIED') {
          setVerifyPendingEmail(data.email || email.trim().toLowerCase());
        }
        setError(data.error || 'No se pudo autenticar.');
        setLoading(false);
        return;
      }

      const target = isAdminRole(data.user.role) ? '/admin' : redirectTo;
      router.push(target);
      router.refresh();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  }

  if (verifyPendingEmail && verifyMessage) {
    return (
      <div className="max-w-md mx-auto rounded-3xl bg-[#0C1018] border border-white/10 p-6 sm:p-8 space-y-4 text-center shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white">Revisa tu correo</h2>
        <p className="text-sm text-emerald-200/90 leading-relaxed">{verifyMessage}</p>
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-left flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-[11px] sm:text-xs text-amber-100/90 leading-relaxed">
            <strong>¿No aparece en tu bandeja principal?</strong> Revisa{' '}
            <strong>Spam</strong>, <strong>Correo no deseado</strong> o{' '}
            <strong>Promociones</strong> (remitente:{' '}
            <strong className="text-white">contacto@nicodograu.cl</strong>).
          </p>
        </div>
        {resendFeedback && (
          <p className="text-xs text-slate-300 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
            {resendFeedback}
          </p>
        )}
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            disabled={resending}
            onClick={() => void handleResend(verifyPendingEmail)}
            className="w-full min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {resending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            Reenviar enlace de confirmación
          </button>
          <button
            type="button"
            onClick={() => {
              setVerifyPendingEmail(null);
              setVerifyMessage(null);
              setResendFeedback(null);
              setTab('LOGIN');
              setError(null);
            }}
            className="text-xs font-medium text-slate-400 hover:text-white py-2 cursor-pointer"
          >
            Ya confirmé mi correo · Iniciar Sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto rounded-3xl bg-[#0C1018] border border-white/10 p-6 sm:p-8 space-y-6 shadow-2xl">
      <div className="grid grid-cols-2 rounded-2xl bg-[#06090F] p-1 border border-white/10">
        <button
          type="button"
          onClick={() => {
            setTab('LOGIN');
            setError(null);
            setVerifyPendingEmail(null);
            setResendFeedback(null);
          }}
          className={`min-h-[42px] rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            tab === 'LOGIN' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Lock className="w-4 h-4" />
          Iniciar Sesión
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('REGISTER');
            setError(null);
            setVerifyPendingEmail(null);
            setResendFeedback(null);
          }}
          className={`min-h-[42px] rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            tab === 'REGISTER' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Crear Cuenta
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === 'REGISTER' && (
          <>
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300 mb-1">
                Nombre completo *
              </label>
              <input
                id="auth-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre y apellido"
                className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-300 mb-1">
                  WhatsApp / Teléfono *
                </label>
                <input
                  id="auth-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+56 9 1234 5678"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="auth-rut" className="block text-xs font-medium text-slate-300 mb-1">
                  RUT *
                </label>
                <input
                  id="auth-rut"
                  required
                  value={rut}
                  onChange={(e) => setRut(formatRut(e.target.value))}
                  placeholder="12.345.678-9"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm font-mono-num text-white"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300 mb-1">
            Correo electrónico *
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Tu correo"
            className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="auth-pass" className="block text-xs font-medium text-slate-300 mb-1">
            Contraseña *
          </label>
          <div className="relative">
            <input
              id="auth-pass"
              name="password"
              type={showPass ? 'text' : 'password'}
              autoComplete={tab === 'LOGIN' ? 'current-password' : 'new-password'}
              required
              minLength={tab === 'REGISTER' ? 6 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {tab === 'REGISTER' && (
            <p className="text-[11px] text-slate-400 mt-1">Mínimo 6 caracteres.</p>
          )}
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-3 text-xs text-rose-200 space-y-2">
            <p>{error}</p>
            {verifyPendingEmail && tab === 'LOGIN' && (
              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResend(verifyPendingEmail)}
                className="text-amber-300 hover:text-amber-200 font-bold underline cursor-pointer disabled:opacity-50"
              >
                {resending ? 'Reenviando...' : 'Reenviar enlace de confirmación'}
              </button>
            )}
            {resendFeedback && <p className="text-emerald-300">{resendFeedback}</p>}
          </div>
        )}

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

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : tab === 'LOGIN' ? (
            'Ingresar'
          ) : (
            'Crear mi Cuenta'
          )}
        </button>

        {tab === 'LOGIN' && (
          <div className="text-center">
            <Link
              href="/recuperar"
              className="text-xs font-medium text-slate-400 hover:text-[#FF8A5C] underline-offset-2 hover:underline transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        )}

        {tab === 'REGISTER' && (
          <p className="text-[11px] text-slate-400 text-center leading-relaxed">
            Te enviaremos un correo desde <span className="text-slate-200">contacto@nicodograu.cl</span> para confirmar tu cuenta antes de reservar. Al crear tu cuenta aceptas nuestras{' '}
            <Link href="/bases" className="text-slate-300 underline hover:text-[#FF7A45]">
              Bases y Términos
            </Link>{' '}
            y la{' '}
            <Link href="/privacidad" className="text-slate-300 underline hover:text-[#FF7A45]">
              Política de Privacidad
            </Link>
            .
          </p>
        )}
      </form>
    </div>
  );
}
