'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Lock, UserPlus } from 'lucide-react';

export function AuthForm({ redirectTo = '/mis-tickets' }: { redirectTo?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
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
      const data = (await res.json()) as { user?: { role: string }; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || 'No se pudo autenticar.');
        setLoading(false);
        return;
      }
      const target = data.user.role === 'ADMIN' ? '/admin' : redirectTo;
      router.push(target);
      router.refresh();
    } catch {
      setError('Error de conexión con el servidor.');
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto rounded-3xl bg-[#0C1018] border border-white/10 p-6 sm:p-8 space-y-6 shadow-2xl">
      <div className="grid grid-cols-2 rounded-2xl bg-[#06090F] p-1 border border-white/10">
        <button
          type="button"
          onClick={() => {
            setTab('LOGIN');
            setError(null);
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
                  RUT (opcional)
                </label>
                <input
                  id="auth-rut"
                  value={rut}
                  onChange={(e) => setRut(e.target.value)}
                  placeholder="12.345.678-9"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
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
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.cl"
            className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="auth-pass" className="block text-xs font-medium text-slate-300 mb-1">
            Contraseña *
          </label>
          <input
            id="auth-pass"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200">
            {error}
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

        {tab === 'REGISTER' && (
          <p className="text-[11px] text-slate-500 text-center leading-relaxed">
            Al crear tu cuenta aceptas nuestras{' '}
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
