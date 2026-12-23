'use client';

import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Check,
  ExternalLink,
  Loader2,
  RotateCw,
  Ticket,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ZoomableReceiptViewer } from '@/components/ZoomableReceiptViewer';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import type { OrderWithDetails } from '@/types/domain';

export function ReceiptReviewModal({
  order,
  busy,
  onClose,
  onConfirm,
  onReject,
}: {
  order: OrderWithDetails | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: (orderId: string, note?: string) => Promise<void>;
  onReject: (orderId: string, note?: string) => Promise<void>;
}) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [note, setNote] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setImgError(false);
    setNote(order?.adminNote || '');
  }, [order?.id, order?.adminNote]);

  useEffect(() => {
    if (!order) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, order]);

  if (!order || !order.receiptUrl) return null;

  const isPdf = order.receiptUrl.toLowerCase().endsWith('.pdf');
  const canConfirm = order.status === 'PENDING_REVIEW';
  const canReject = order.status === 'PENDING_REVIEW' || order.status === 'AWAITING_PROOF';

  const statusBadgeStyle =
    order.status === 'CONFIRMED'
      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
      : order.status === 'PENDING_REVIEW'
        ? 'bg-[#FF5A1F]/15 border-[#FF5A1F]/45 text-[#FF9E75]'
        : order.status === 'AWAITING_PROOF'
          ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
          : 'bg-rose-500/15 border-rose-500/40 text-rose-300';

  const statusDotStyle =
    order.status === 'CONFIRMED'
      ? 'bg-emerald-400'
      : order.status === 'PENDING_REVIEW'
        ? 'bg-[#FF5A1F]'
        : order.status === 'AWAITING_PROOF'
          ? 'bg-sky-400'
          : 'bg-rose-400';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="max-w-5xl w-full max-h-[92vh] overflow-y-auto rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CABECERA STICKY CON BOTON X SIEMPRE ARRIBA A LA DERECHA */}
        <div className="sticky top-0 z-20 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#080B12]/95 backdrop-blur-md space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-3">
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0 pt-0.5">
              <BadgeCheck className="w-5 h-5 text-[#FF5A1F] shrink-0" />
              <h3 className="font-display text-base sm:text-lg font-bold text-white leading-tight">
                Comprobante ·{' '}
                <span className="font-mono-num text-[#FF7A45]">{order.orderCode}</span>
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold tracking-wide whitespace-nowrap ${statusBadgeStyle}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusDotStyle}`} />
                {getStatusLabel(order.status)}
              </span>
            </div>

            {/* Boton cerrar en esquina superior derecha siempre visible en movil */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor"
              className="sm:hidden shrink-0 w-11 h-11 rounded-xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-white inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
            <div className="flex items-center gap-1.5">
              {!isPdf && (
                <>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                    title="Alejar"
                    className="min-w-[38px] min-h-[38px] p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-mono-num text-xs text-slate-300 min-w-[44px] text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                    title="Acercar"
                    className="min-w-[38px] min-h-[38px] p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    title="Rotar 90°"
                    className="min-w-[38px] min-h-[38px] p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </>
              )}
              <a
                href={order.receiptUrl}
                target="_blank"
                rel="noreferrer"
                title="Abrir en nueva pestaña"
                className="min-w-[38px] min-h-[38px] p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center gap-1 text-xs"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor"
              className="hidden sm:inline-flex w-10 h-10 rounded-xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-slate-200 hover:text-white items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CUERPO EN 2 COLUMNAS */}
        <div className="grid lg:grid-cols-12">
          {/* IZQUIERDA: VISOR DE COMPROBANTE */}
          <div className="lg:col-span-7 bg-[#05070B] p-2 sm:p-4 h-[42vh] lg:h-[72vh] overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10 flex items-center justify-center">
            {isPdf ? (
              <iframe
                src={order.receiptUrl}
                title={`Comprobante ${order.orderCode}`}
                className="w-full h-full rounded-xl bg-white"
              />
            ) : imgError ? (
              <div className="text-center space-y-2 p-6 text-sm text-rose-300">
                <p>No se pudo cargar la imagen del comprobante.</p>
                <a
                  href={order.receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block underline text-amber-300 text-xs"
                >
                  Intentar abrir archivo directo
                </a>
              </div>
            ) : (
              <ZoomableReceiptViewer
                src={order.receiptUrl}
                alt={`Comprobante de transferencia ${order.orderCode}`}
                zoom={zoom}
                rotation={rotation}
                onZoomChange={setZoom}
                onError={() => setImgError(true)}
                imgClassName="max-w-full max-h-[36vh] lg:max-h-[62vh] object-contain rounded-xl shadow-2xl select-none"
              />
            )}
          </div>

          {/* DERECHA: DATOS PARA CONCILIAR */}
          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#07090E] border border-white/10 p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Monto Esperado
                  </p>
                  <p className="font-mono-num text-2xl font-bold text-[#FF7A45] mt-0.5">
                    {formatCLP(order.totalAmount)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Ref. Operación
                  </p>
                  <p className="font-mono-num text-sm font-semibold text-white mt-0.5">
                    {order.transferReference || 'Sin código'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#07090E] border border-white/10 p-4 space-y-2 text-xs">
                <p className="font-semibold text-white text-sm">{order.raffle.title}</p>
                <div className="space-y-1 text-slate-300">
                  <p>
                    <span className="text-slate-400">Comprador:</span>{' '}
                    <strong>{order.user.name}</strong>
                  </p>
                  <p>
                    <span className="text-slate-400">Correo:</span> {order.user.email}
                  </p>
                  <p>
                    <span className="text-slate-400">WhatsApp:</span> {order.user.phone}
                  </p>
                  {order.user.rut && (
                    <p>
                      <span className="text-slate-400">RUT:</span> {order.user.rut}
                    </p>
                  )}
                  <p>
                    <span className="text-slate-400">Fecha pedido:</span>{' '}
                    {formatDateCL(order.createdAt)}
                  </p>
                  {order.bankAccount && (
                    <p>
                      <span className="text-slate-400">Cuenta destino:</span>{' '}
                      {order.bankAccount.bankName} ({order.bankAccount.accountNumber})
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-slate-400">
                  Números del pedido ({order.tickets.length}):
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {order.tickets.map((t) => (
                    <span
                      key={t.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold border ${
                        t.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      }`}
                    >
                      <Ticket className="w-3 h-3" />#{t.number}
                    </span>
                  ))}
                </div>
              </div>

              {canReject && (
                <div>
                  <label
                    htmlFor="admin-receipt-note"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    Nota de verificación (opcional)
                  </label>
                  <input
                    id="admin-receipt-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ej: Abono verificado en cartola BancoEstado"
                    className="w-full h-10 px-3 rounded-xl bg-[#07090E] border border-white/15 text-xs text-white"
                  />
                </div>
              )}
            </div>

            {canReject && (
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                {canConfirm && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onConfirm(order.id, note)}
                    className="min-h-[46px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    Confirmar Pago
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onReject(order.id, note)}
                  className={`${canConfirm ? '' : 'col-span-2 '}min-h-[46px] px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 disabled:opacity-50 text-rose-200 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer`}
                >
                  <XCircle className="w-4 h-4" />
                  Rechazar y Liberar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
