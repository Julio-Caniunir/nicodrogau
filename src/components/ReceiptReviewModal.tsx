'use client';

import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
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

const QUICK_REASONS = [
  'Abono no recibido en cartola',
  'Monto no coincide',
  'Comprobante ilegible',
];

function buildBuyerWhatsAppHref(order: OrderWithDetails): string | null {
  const digits = (order.user.phone || '').replace(/[^0-9]/g, '');
  if (digits.length < 8) return null;
  const phone = digits.startsWith('56') ? digits : digits.length === 9 ? `56${digits}` : digits;
  const wave = String.fromCodePoint(0x1f44b);
  const receipt = String.fromCodePoint(0x1f9fe);
  const text = `${wave} Hola ${order.user.name}, te escribo desde nicodograu.cl por tu pedido ${receipt} ${order.orderCode} (${order.raffle.title}).`;
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(text)}`;
}

export function ReceiptReviewModal({
  order,
  busy,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  onClose,
  onConfirm,
  onReject,
}: {
  order: OrderWithDetails | null;
  busy: boolean;
  currentIndex?: number;
  totalCount?: number;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
  onConfirm: (orderId: string, note?: string) => Promise<void>;
  onReject: (orderId: string, note?: string) => Promise<void>;
}) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [note, setNote] = useState('');
  const [imgError, setImgError] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setImgError(false);
    setCopiedKey(null);
    setNote(order?.adminNote || '');
  }, [order?.id, order?.adminNote]);

  useEffect(() => {
    if (!order) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onNext, onPrev, order]);

  if (!order || !order.receiptUrl) return null;

  const isPdf = order.receiptUrl.toLowerCase().endsWith('.pdf');
  const canConfirm = order.status === 'PENDING_REVIEW';
  const canReject = order.status === 'PENDING_REVIEW' || order.status === 'AWAITING_PROOF';
  const hasNav = typeof totalCount === 'number' && totalCount > 1 && typeof currentIndex === 'number';
  const whatsappHref = buildBuyerWhatsAppHref(order);

  async function copyValue(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
    } catch {
      // Silencioso si el navegador bloquea el portapapeles
    }
  }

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
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Comprobante ${order.orderCode}`}
      onClick={onClose}
    >
      <div
        className="max-w-6xl w-full max-h-[94dvh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CABECERA FIJA */}
        <div className="shrink-0 px-4 sm:px-5 py-3 border-b border-white/10 bg-[#080B12] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <BadgeCheck className="w-5 h-5 text-[#FF5A1F] shrink-0" />
              <h3 className="font-display text-base sm:text-lg font-bold text-white leading-tight flex items-center gap-1.5">
                <span className="font-mono-num text-[#FF7A45]">{order.orderCode}</span>
                <button
                  type="button"
                  onClick={() => void copyValue('code', order.orderCode)}
                  title="Copiar código"
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  {copiedKey === 'code' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold tracking-wide whitespace-nowrap ${statusBadgeStyle}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusDotStyle}`} />
                {getStatusLabel(order.status)}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor"
              className="sm:hidden shrink-0 w-10 h-10 rounded-xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-white inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
            {hasNav && (
              <div className="inline-flex items-center gap-1 rounded-xl bg-white/5 border border-white/10 p-0.5">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Comprobante anterior"
                  className="w-8 h-8 rounded-lg hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono-num text-[11px] text-slate-300 px-1.5 min-w-[44px] text-center">
                  {currentIndex + 1} / {totalCount}
                </span>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Siguiente comprobante"
                  className="w-8 h-8 rounded-lg hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-1">
              {!isPdf && (
                <>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                    title="Alejar"
                    className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setRotation(0);
                    }}
                    title="Restablecer zoom y rotación"
                    className="font-mono-num text-xs text-slate-300 hover:text-white px-2 h-9 rounded-lg hover:bg-white/10 min-w-[48px] cursor-pointer"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                    title="Acercar"
                    className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    title="Rotar 90°"
                    className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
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
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center justify-center"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor"
              className="hidden sm:inline-flex w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-slate-200 hover:text-white items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CUERPO EN 2 COLUMNAS */}
        <div className="flex-1 min-h-0 grid lg:grid-cols-12 overflow-hidden">
          {/* IZQUIERDA: VISOR */}
          <div className="lg:col-span-7 bg-[#05070B] p-2 sm:p-4 h-[38vh] lg:h-full overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10 flex items-center justify-center">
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
                imgClassName="max-w-full max-h-[34vh] lg:max-h-[76vh] object-contain rounded-xl shadow-2xl select-none"
              />
            )}
          </div>

          {/* DERECHA: DATOS + ACCIONES FIJAS */}
          <div className="lg:col-span-5 flex flex-col min-h-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
              {/* Monto + Ref copiables */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#07090E] border border-white/10 p-3">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Monto Esperado
                    </p>
                    <button
                      type="button"
                      onClick={() => void copyValue('amount', String(order.totalAmount))}
                      title="Copiar monto"
                      className="text-slate-500 hover:text-white cursor-pointer"
                    >
                      {copiedKey === 'amount' ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                  <p className="font-mono-num text-xl font-bold text-[#FF7A45] mt-0.5">
                    {formatCLP(order.totalAmount)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#07090E] border border-white/10 p-3">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Ref. Operación
                    </p>
                    {order.transferReference && (
                      <button
                        type="button"
                        onClick={() => void copyValue('ref', order.transferReference || '')}
                        title="Copiar referencia"
                        className="text-slate-500 hover:text-white cursor-pointer"
                      >
                        {copiedKey === 'ref' ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                  <p className="font-mono-num text-sm font-semibold text-white mt-1 truncate">
                    {order.transferReference || 'Sin código'}
                  </p>
                </div>
              </div>

              {/* Comprador + Contacto rápido */}
              <div className="rounded-2xl bg-[#07090E] border border-white/10 p-3.5 space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{order.raffle.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatDateCL(order.createdAt)}
                      {order.confirmedAt ? ` · Confirmado ${formatDateCL(order.confirmedAt)}` : ''}
                    </p>
                  </div>
                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1FA855]/20 hover:bg-[#1FA855]/35 border border-[#1FA855]/40 text-emerald-300 text-[11px] font-semibold"
                    >
                      WhatsApp
                    </a>
                  )}
                </div>

                <div className="pt-2 border-t border-white/5 space-y-1 text-slate-300">
                  <p>
                    <span className="text-slate-400">Comprador:</span>{' '}
                    <strong className="text-white">{order.user.name}</strong>
                  </p>
                  <p className="truncate">
                    <span className="text-slate-400">Correo:</span> {order.user.email}
                  </p>
                  <p>
                    <span className="text-slate-400">Teléfono:</span> {order.user.phone}
                  </p>
                  {order.user.rut && (
                    <p className="flex items-center gap-1.5">
                      <span className="text-slate-400">RUT:</span>
                      <span className="font-mono-num">{order.user.rut}</span>
                      <button
                        type="button"
                        onClick={() => void copyValue('rut', order.user.rut || '')}
                        title="Copiar RUT"
                        className="text-slate-500 hover:text-white cursor-pointer"
                      >
                        {copiedKey === 'rut' ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </p>
                  )}
                  {order.bankAccount && (
                    <p>
                      <span className="text-slate-400">Cuenta destino:</span>{' '}
                      {order.bankAccount.bankName} ({order.bankAccount.accountNumber})
                    </p>
                  )}
                </div>
              </div>

              {/* Números */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-400">
                  Números del pedido ({order.tickets.length})
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {order.tickets.map((t) => (
                    <span
                      key={t.id}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-mono-num text-xs font-bold border ${
                        t.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      <Ticket className="w-3 h-3" />#{t.number}
                    </span>
                  ))}
                </div>
              </div>

              {/* Nota + motivos rápidos */}
              {canReject ? (
                <div className="space-y-2">
                  <label
                    htmlFor="admin-receipt-note"
                    className="block text-[11px] font-medium text-slate-300"
                  >
                    Nota de verificación / motivo de rechazo
                  </label>
                  <input
                    id="admin-receipt-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ej: Abono verificado en cartola BancoEstado"
                    className="w-full h-10 px-3 rounded-xl bg-[#07090E] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-xs text-white"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_REASONS.map((reason) => (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setNote(reason)}
                        className="px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] text-slate-300 cursor-pointer"
                      >
                        {reason}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                order.adminNote && (
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 text-xs text-slate-300">
                    <span className="text-slate-400 font-semibold">Nota registrada: </span>
                    {order.adminNote}
                  </div>
                )
              )}
            </div>

            {canReject && (
              <div className="shrink-0 p-4 border-t border-white/10 bg-[#080B12] grid grid-cols-2 gap-2.5">
                {canConfirm && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onConfirm(order.id, note)}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
                  className={`${canConfirm ? '' : 'col-span-2 '}min-h-[44px] px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 disabled:opacity-50 text-rose-200 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer`}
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
