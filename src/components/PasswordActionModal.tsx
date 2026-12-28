'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  X,
} from 'lucide-react';
import type { SafeUser } from '@/types/domain';

function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
  const arr = new Uint8Array(12);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i += 1) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (n) => chars[n % chars.length]).join('');
}

export function PasswordActionModal({
  user,
  onClose,
  onSuccess,
}: {
  user: SafeUser | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [mode, setMode] = useState<'MANUAL' | 'EMAIL'>('MANUAL');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(true);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setMode('MANUAL');
    setPassword('');
    setShowPass(true);
    setCopied(false);
    setError(null);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, user]);

  if (!user) return null;

  async function handleCopy() {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignorar si el navegador bloquea el portapapeles
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'No se pudo actualizar la contraseña.');
        return;
      }
      onSuccess(`Contraseña actualizada correctamente para ${user.email}.`);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSendResetEmail() {
    if (!user) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/send-reset`, {
        method: 'POST',
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'No se pudo enviar el correo de recuperación.');
        return;
      }
      onSuccess(data.message || `Enlace de recuperación enviado a ${user.email}.`);
      onClose();
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Gestionar clave de ${user.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/10 bg-[#090C12] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
              Gestionar Contraseña
            </h3>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {user.name} · {user.email}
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

        <div className="p-5 space-y-4">
          {/* Selector de método */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#07090E] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('MANUAL');
                setError(null);
              }}
              className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'MANUAL'
                  ? 'bg-[#FF5A1F] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Cambiar ahora
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('EMAIL');
                setError(null);
              }}
              className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'EMAIL'
                  ? 'bg-[#FF5A1F] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Enviar enlace
            </button>
          </div>

          {mode === 'MANUAL' ? (
            <form onSubmit={handleManualSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Nueva contraseña
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 min-w-0">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres..."
                      className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[#07090E] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm font-mono-num text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Ocultar clave' : 'Mostrar clave'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPassword(generateTempPassword());
                      setShowPass(true);
                    }}
                    className="text-[11px] font-semibold text-[#FF8A5C] hover:text-orange-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Generar segura
                  </button>
                  {password && (
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      className="text-[11px] font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          Copiada
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copiar clave
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-2 text-xs text-rose-200">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Guardar clave
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#07090E] border border-white/10 p-4 text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 text-[#FF7A45] flex items-center justify-center mx-auto">
                  <Mail className="w-5 h-5" />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Se enviará un correo desde <strong className="text-white">contacto@nicodograu.cl</strong> a{' '}
                  <strong className="text-amber-300 break-all">{user.email}</strong> con un enlace
                  seguro válido por <strong>1 hora</strong> y de un solo uso.
                </p>
                <p className="text-[11px] text-amber-200/90 leading-relaxed pt-1 border-t border-white/10">
                  Indícale al usuario que revise también su carpeta de <strong>Spam o Correo no deseado</strong> si no lo ve en su bandeja principal.
                </p>
              </div>

              {error && (
                <p className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-2 text-xs text-rose-200">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSendResetEmail()}
                  className="h-10 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {busy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mail className="w-3.5 h-3.5" />
                  )}
                  Enviar correo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
