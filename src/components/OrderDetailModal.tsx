'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BadgeCheck,
  Clock,
  ExternalLink,
  FileCheck2,
  Sparkles,
  Ticket,
  Upload,
  X,
} from 'lucide-react';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import type { OrderWithDetails } from '@/types/domain';

function StatusPill({ status }: { status: OrderWithDetails['status'] }) {
  if (status === 'CONFIRMED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
        <BadgeCheck className="w-3.5 h-3.5" />
        {getStatusLabel(status)}
      </span>
    );
  }
  if (status === 'PENDING_REVIEW') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
        <Clock className="w-3.5 h-3.5" />
        {getStatusLabel(status)}
      </span>
    );
  }
  if (status === 'AWAITING_PROOF') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
        <Clock className="w-3.5 h-3.5" />
        {getStatusLabel(status)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
      <Clock className="w-3.5 h-3.5" />
      {getStatusLabel(status)}
    </span>
  );
}

export function OrderDetailModal({
  order,
  onClose,
  onSelectTicket,
}: {
  order: OrderWithDetails | null;
  onClose: () => void;
  onSelectTicket?: (orderCode: string, ticketNumber: string) => void;
}) {
  useEffect(() => {
    if (!order) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const isConfirmed = order.status === 'CONFIRMED';
  const confirmedTickets = order.tickets.filter((t) => t.status === 'CONFIRMED');
  const firstConfirmed = confirmedTickets[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-white/10 flex items-start justify-between gap-3 bg-[#090C12]">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={order.status} />
              <span className="font-mono-num text-xs font-bold text-slate-300 px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
                {order.orderCode}
              </span>
            </div>
            <h2
              id="order-detail-title"
              className="font-display text-lg font-bold text-white leading-snug"
            >
              {order.raffle.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="shrink-0 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Resumen económico y fechas */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#07090E] border border-white/10 p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Total pagado</p>
              <p className="font-mono-num text-lg font-bold text-amber-400 mt-0.5">
                {formatCLP(order.totalAmount)}
              </p>
            </div>
            <div className="rounded-xl bg-[#07090E] border border-white/10 p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Cantidad</p>
              <p className="font-mono-num text-lg font-bold text-white mt-0.5">
                {order.ticketCount} {order.ticketCount === 1 ? 'ticket' : 'tickets'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#07090E] border border-white/10 divide-y divide-white/5 text-xs">
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Fecha de compra</span>
              <span className="text-slate-200 font-medium">{formatDateCL(order.createdAt)}</span>
            </div>
            {order.confirmedAt && (
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-400">Confirmado</span>
                <span className="text-emerald-300 font-medium">
                  {formatDateCL(order.confirmedAt)}
                </span>
              </div>
            )}
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Comprobante</span>
              {order.receiptUrl ? (
                <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  Adjunto
                </span>
              ) : (
                <span className="text-slate-500">Sin adjuntar</span>
              )}
            </div>
            {order.transferReference && (
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-400">Referencia</span>
                <span className="font-mono-num text-slate-200 font-semibold truncate">
                  {order.transferReference}
                </span>
              </div>
            )}
            {order.bankAccount && (
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-400">Banco</span>
                <span className="text-slate-200 font-medium truncate">
                  {order.bankAccount.bankName}
                </span>
              </div>
            )}
          </div>

          {order.adminNote && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 flex items-start gap-2 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <p className="font-bold text-amber-300">Nota del equipo</p>
                <p className="mt-0.5">{order.adminNote}</p>
              </div>
            </div>
          )}

          {/* Números del pedido */}
          {order.tickets.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5 text-[#FF7A45]" />
                  Tus números ({order.tickets.length})
                </p>
                {isConfirmed && onSelectTicket && (
                  <span className="text-[11px] text-slate-400">
                    Toca un número para verlo en 3D
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {order.tickets.map((t) => {
                  const canPreview = isConfirmed && t.status === 'CONFIRMED' && Boolean(onSelectTicket);
                  if (canPreview) {
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onSelectTicket?.(order.orderCode, t.number);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono-num text-xs font-bold bg-emerald-500/15 hover:bg-[#FF5A1F] border border-emerald-500/35 hover:border-orange-300 text-emerald-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />#{t.number}
                      </button>
                    );
                  }
                  return (
                    <span
                      key={t.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-mono-num text-xs font-bold border ${
                        t.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      <Ticket className="w-3 h-3" />#{t.number}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="px-5 py-4 border-t border-white/10 bg-[#090C12] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            {isConfirmed && firstConfirmed && onSelectTicket && (
              <button
                type="button"
                onClick={() => {
                  onSelectTicket(order.orderCode, firstConfirmed.number);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ver Stickers 3D
              </button>
            )}

            {order.status === 'AWAITING_PROOF' && (
              <Link
                href={`/pedido/${order.orderCode}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Subir comprobante
              </Link>
            )}

            <Link
              href={`/sorteo/${order.raffle.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200"
            >
              Padrón
              <ExternalLink className="w-3 h-3 opacity-75" />
            </Link>
          </div>

          <Link
            href={`/pedido/${order.orderCode}`}
            className="text-[11px] font-medium text-slate-400 hover:text-white underline underline-offset-2"
          >
            Abrir página del pedido
          </Link>
        </div>
      </div>
    </div>
  );
}
