import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight, BadgeCheck, Clock, Upload } from 'lucide-react';
import { OrderStickersStrip } from '@/components/OrderStickersStrip';
import { getSessionPayload } from '@/lib/auth';
import { getUserOrdersAndTickets } from '@/lib/db';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function MyTicketsPage() {
  const session = await getSessionPayload();
  if (!session) {
    redirect('/ingresar');
  }

  const orders = await getUserOrdersAndTickets(session.sub);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Mis Tickets y Pedidos</h1>
          <p className="text-sm text-slate-400 mt-1">
            Hola <strong className="text-white">{session.name}</strong> ({session.email})
          </p>
        </div>
        <Link
          href="/#sorteos"
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2"
        >
          Ver Sorteos Activos
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl bg-[#0C1018] border border-white/10 p-10 text-center space-y-4">
          <p className="text-slate-300">Aún no tienes pedidos ni números reservados.</p>
          <Link
            href="/#sorteos"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
          >
            Participar en un sorteo
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl bg-[#0C1018] border border-white/10 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs px-2.5 py-1 rounded-lg bg-white/10 text-white font-bold">
                      {order.orderCode}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        order.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : order.status === 'PENDING_REVIEW'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : order.status === 'AWAITING_PROOF'
                              ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                              : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {order.status === 'CONFIRMED' ? (
                        <BadgeCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {getStatusLabel(order.status)}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-white mt-2">
                    {order.raffle.title}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {formatDateCL(order.createdAt)}
                    {order.transferReference ? ` · Ref: ${order.transferReference}` : ''}
                  </p>
                </div>

                <div className="text-right space-y-2">
                  <p className="font-mono-num text-xl font-bold text-amber-400">
                    {formatCLP(order.totalAmount)}
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    {(order.status === 'AWAITING_PROOF' || order.status === 'PENDING_REVIEW') && (
                      <Link
                        href={`/pedido/${order.orderCode}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/25"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {order.status === 'AWAITING_PROOF' ? 'Subir Comprobante' : 'Ver Pedido'}
                      </Link>
                    )}
                    <Link
                      href={`/sorteo/${order.raffle.slug}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-200 hover:bg-white/10"
                    >
                      Padrón / Sorteo
                    </Link>
                  </div>
                </div>
              </div>

              {order.tickets.length > 0 ? (
                <div className="pt-3 border-t border-white/10">
                  <OrderStickersStrip
                    raffleId={order.raffle.id}
                    raffleTitle={order.raffle.title}
                    raffleSlug={order.raffle.slug}
                    orderCode={order.orderCode}
                    tickets={order.tickets}
                    canDownloadStickers={order.status === 'CONFIRMED'}
                  />
                </div>
              ) : (
                order.adminNote && (
                  <p className="text-xs text-rose-300 pt-2 border-t border-white/10">
                    Nota: {order.adminNote}
                  </p>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
