'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useState } from 'react';
import { isAdminRole } from '@/lib/roles';
import type { SessionPayload } from '@/lib/auth';

export function Navbar({ session }: { session: SessionPayload | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setOpen(false);
    router.push('/');
    router.refresh();
  }

  const navLinks = session
    ? [
        { href: '/', label: 'Sorteos' },
        { href: '/mis-tickets', label: 'Mis Stickers' },
      ]
    : [
        { href: '/', label: 'Sorteos' },
        { href: '/verificar', label: 'Verificar Ticket' },
        { href: '/mis-tickets', label: 'Mis Stickers' },
      ];

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <img
            src="/images/brand/logo-nicodograu.webp"
            alt="Nico Dograu"
            className="h-12 w-auto object-contain drop-shadow-[0_2px_10px_rgba(225,29,72,0.35)] transition-transform group-hover:scale-[1.03]"
          />
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-white/5 border border-white/10 font-mono-num text-[11px] font-bold text-[#FF7A45]">
            .CL
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Navegación principal">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdminRole(session?.role) && (
            <Link
              href="/admin"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                pathname.startsWith('/admin')
                  ? 'bg-[#FF5A1F]/20 text-[#FF7A45] border border-[#FF5A1F]/40'
                  : 'text-[#FF7A45] hover:bg-[#FF5A1F]/10'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Panel Admin
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {session ? (
            <div className="flex items-center gap-2.5">
              <Link
                href="/mis-tickets"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200 hover:bg-white/10"
              >
                <User className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span className="max-w-[140px] truncate">{session.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/ingresar"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm transition-all shadow-md shadow-[#FF5A1F]/25"
            >
              Ingresar
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          className="md:hidden p-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#0A0E16] px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5"
            >
              {item.label}
            </Link>
          ))}
          {isAdminRole(session?.role) && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#FF7A45] bg-[#FF5A1F]/10"
            >
              Panel Admin
            </Link>
          )}
          <div className="pt-2 border-t border-white/10">
            {session ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-rose-300 hover:bg-white/5"
              >
                Cerrar sesión ({session.name})
              </button>
            ) : (
              <Link
                href="/ingresar"
                onClick={() => setOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white font-bold text-sm"
              >
                Ingresar / Crear Cuenta
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
