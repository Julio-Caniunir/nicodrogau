import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Search, Sparkles } from 'lucide-react';
import { MyTicketsClient } from '@/components/MyTicketsClient';
import { VerifierClient } from '@/components/VerifierClient';
import { getSessionPayload } from '@/lib/auth';
import { getUserOrdersAndTickets, listRaffles } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Verificador Público de Tickets',
  description:
    'Comprueba en tiempo real si tus números de sorteo están Confirmados o Por Confirmar en nicodograu.cl ingresando tu código de pedido, correo, RUT o número.',
  alternates: {
    canonical: '/verificar',
  },
};

export default async function VerifyPage() {
  const [raffles, session] = await Promise.all([listRaffles(false), getSessionPayload()]);
  const raffleOptions = raffles.map((r) => ({ id: r.id, title: r.title }));

  // Si el usuario tiene sesión iniciada, reutilizamos la misma billetera 3D unificada
  // con la pestaña "Verificar" activa (sin duplicar la lista antigua).
  if (session) {
    const myOrders = await getUserOrdersAndTickets(session.sub);
    return (
      <MyTicketsClient
        userName={session.name}
        userEmail={session.email}
        orders={myOrders}
        raffles={raffleOptions}
        initialTab="VERIFY"
        pageTitle="Verificar y Mis Stickers"
      />
    );
  }

  // Visitante sin sesión: verificador público limpio y amigable con el mismo estilo visual.
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-5">
      <div className="rounded-2xl bg-[#0C1018] border border-white/10 p-5 sm:p-6 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-semibold text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5" />
          Consulta pública en tiempo real
        </div>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight flex items-center gap-2.5">
            <Search className="w-6 h-6 text-[#FF7A45] shrink-0" />
            Verificar Tickets
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Revisa al instante si un número está{' '}
            <span className="text-amber-300 font-medium">Por Confirmar</span> o{' '}
            <span className="text-emerald-300 font-medium">Confirmado</span> sin necesidad de iniciar sesión.
          </p>
        </div>
      </div>

      <VerifierClient raffles={raffleOptions} />

      <div className="rounded-2xl bg-gradient-to-r from-[#0C1018] to-[#131926] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[#FF7A45]" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">¿Ya compraste con tu cuenta?</p>
            <p className="text-xs text-slate-400">
              Inicia sesión para ver todos tus números juntos y descargar tus Stickers 3D en HD.
            </p>
          </div>
        </div>
        <Link
          href="/ingresar"
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#FF5A1F] border border-white/15 text-xs font-bold text-white transition-colors whitespace-nowrap"
        >
          Ir a Mis Stickers
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
