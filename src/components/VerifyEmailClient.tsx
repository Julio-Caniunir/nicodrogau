'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

export function VerifyEmailClient({ token }: { token: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error'
  );
  const [message, setMessage] = useState<string>(
    token ? 'Confirmando tu correo electrónico...' : 'Falta el enlace de verificación.'
  );

  useEffect(() => {
    if (!token) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          message?: string;
          error?: string;
        };
        if (!active) return;
        if (!res.ok) {
          setStatus('error');
          setMessage(
            data.error ||
              'El enlace venció o no es válido. Solicita uno nuevo desde Iniciar Sesión.'
          );
          return;
        }
        setStatus('success');
        setMessage(
          data.message ||
            '¡Correo confirmado! Tu cuenta ya está activa y puedes reservar tus números.'
        );
        router.refresh();
      } catch {
        if (!active) return;
        setStatus('error');
        setMessage('Error de conexión al confirmar tu correo.');
      }
    })();
    return () => {
      active = false;
    };
  }, [router, token]);

  return (
    <div className="max-w-md mx-auto rounded-3xl bg-[#0C1018] border border-white/10 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
      {status === 'loading' && (
        <>
          <div className="w-12 h-12 rounded-2xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/35 text-[#FF7A45] flex items-center justify-center mx-auto">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Verificando cuenta...</h1>
          <p className="text-sm text-slate-400">{message}</p>
        </>
      )}

      {status === 'success' && (
        <>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">¡Correo confirmado!</h1>
          <p className="text-sm text-emerald-200/90 leading-relaxed">{message}</p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              href="/#sorteos"
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm inline-flex items-center justify-center"
            >
              Ver Sorteos
            </Link>
            <Link
              href="/mis-tickets"
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-semibold text-sm inline-flex items-center justify-center"
            >
              Mis Stickers
            </Link>
          </div>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Enlace no válido</h1>
          <p className="text-sm text-rose-200/90 leading-relaxed">{message}</p>
          <Link
            href="/ingresar"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-[#FF5A1F] hover:brightness-110 text-white font-bold text-sm"
          >
            Ir a Iniciar Sesión
          </Link>
        </>
      )}
    </div>
  );
}
