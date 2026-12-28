'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, Mail } from 'lucide-react';

export function RecoverPasswordClient({ token }: { token: string }) {
  const isResetMode = Boolean(token);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRequestLink(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudo enviar el enlace.');
        return;
      }
      setSuccess(
        data.message ||
          'Si el correo está registrado, enviamos un enlace para restablecer tu contraseña (válido por 1 hora).'
      );
      setEmail('');
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || 'El enlace expiró o no es válido.');
        return;
      }
      setSuccess(data.message || 'Contraseña actualizada correctamente.');
      setPassword('');
      setConfirmPassword('');
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto rounded-3xl bg-[#0C1018] border border-white/10 p-6 sm:p-8 space-y-5 shadow-2xl">
      <div className="text-center space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/35 text-[#FF7A45] flex items-center justify-center mx-auto">
          {isResetMode ? <KeyRound className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
        </div>
        <h1 className="font-display text-2xl font-bold text-white">
          {isResetMode ? 'Crear Nueva Contraseña' : 'Recuperar Contraseña'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          {isResetMode
            ? 'Elige una contraseña nueva segura para entrar a tu cuenta.'
            : 'Ingresa tu correo y te enviaremos un enlace válido por 1 hora.'}
        </p>
      </div>

      {success ? (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/35 p-4 text-center space-y-3">
          <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
          <p className="text-xs sm:text-sm text-emerald-200 leading-relaxed">{success}</p>
          {!isResetMode && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-left flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-[11px] sm:text-xs text-amber-100/90 leading-relaxed">
                <strong>¿No aparece en tu bandeja principal?</strong> Revisa tu carpeta de{' '}
                <strong>Spam</strong>, <strong>Correo no deseado</strong> o{' '}
                <strong>Promociones</strong> (remitente: <strong className="text-white">contacto@nicodograu.cl</strong>).
              </p>
            </div>
          )}
          <Link
            href="/ingresar"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
          >
            Ir a Iniciar Sesión
          </Link>
        </div>
      ) : isResetMode ? (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="recover-new-pass" className="block text-xs font-medium text-slate-300">
              Nueva contraseña *
            </label>
            <div className="relative">
              <input
                id="recover-new-pass"
                name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[#07090E] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Mostrar contraseña"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="recover-confirm-pass" className="block text-xs font-medium text-slate-300">
              Confirmar contraseña *
            </label>
            <input
              id="recover-confirm-pass"
              name="confirmPassword"
              type={showPass ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña"
              className="w-full h-11 px-3.5 rounded-xl bg-[#07090E] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            Guardar Contraseña
          </button>
        </form>
      ) : (
        <form onSubmit={handleRequestLink} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="recover-email" className="block text-xs font-medium text-slate-300">
              Correo electrónico *
            </label>
            <input
              id="recover-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Tu correo"
              className="w-full h-11 px-3.5 rounded-xl bg-[#07090E] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            Enviar enlace de recuperación
          </button>

          <p className="text-[11px] text-center text-slate-400 leading-relaxed">
            El correo llegará desde <span className="text-slate-200 font-medium">contacto@nicodograu.cl</span>. Si no lo ves, revisa tu carpeta de <strong className="text-amber-300">Spam o Correo no deseado</strong>.
          </p>
        </form>
      )}

      <div className="text-center pt-1">
        <Link
          href="/ingresar"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a Iniciar Sesión
        </Link>
      </div>
    </div>
  );
}
