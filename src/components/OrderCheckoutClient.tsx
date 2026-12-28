'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  FileText,
  Loader2,
  Maximize2,
  RotateCw,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Countdown } from '@/components/Countdown';
import { OrderStickersStrip } from '@/components/OrderStickersStrip';
import { ZoomableReceiptViewer } from '@/components/ZoomableReceiptViewer';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import { buildWhatsAppSupportLink } from '@/lib/legal';
import type { BankAccountRecord, OrderWithDetails } from '@/types/domain';

function CopyField({
  label,
  value,
  highlight = false,
  className = '',
}: {
  label: string;
  value: string;
  highlight?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignorar si clipboard no disponible
    }
  }

  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-xl bg-[#06090F] border px-3 py-2 ${
        highlight ? 'border-amber-500/40 bg-amber-500/[0.06]' : 'border-white/10'
      } ${className}`}
    >
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-slate-400 leading-none mb-1">
          {label}
        </p>
        <p
          className={`font-mono-num font-semibold leading-tight ${
            highlight ? 'text-amber-300 text-sm' : 'text-white text-[11px] sm:text-xs'
          }`}
        >
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copiar ${label}`}
        className="shrink-0 h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-400/50 text-[11px] font-medium text-slate-200 transition-colors cursor-pointer"
      >
        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
        {copied ? 'Listo' : 'Copiar'}
      </button>
    </div>
  );
}

export function OrderCheckoutClient({
  initialOrder,
  availableBanks = [],
  canViewStickers = false,
}: {
  initialOrder: OrderWithDetails;
  availableBanks?: BankAccountRecord[];
  canViewStickers?: boolean;
}) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderWithDetails>(initialOrder);
  const banksToShow =
    availableBanks.length > 0
      ? availableBanks
      : initialOrder.bankAccount
        ? [initialOrder.bankAccount]
        : [];
  const [selectedBankId, setSelectedBankId] = useState<string>(banksToShow[0]?.id || '');
  const [copiedAll, setCopiedAll] = useState(false);
  const [transferRef, setTransferRef] = useState(initialOrder.transferReference || '');
  const [file, setFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedIsPdf, setUploadedIsPdf] = useState(false);
  const [receiptImgError, setReceiptImgError] = useState(false);
  const [previewModal, setPreviewModal] = useState<{
    url: string;
    title: string;
    isPdf: boolean;
  } | null>(null);
  const [modalZoom, setModalZoom] = useState(1);
  const [modalRotate, setModalRotate] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!previewModal) return;
    function onKeyDown(ev: KeyboardEvent) {
      if (ev.key === 'Escape') setPreviewModal(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewModal]);

  function openPreviewModal(url: string, title: string, isPdf: boolean) {
    setModalZoom(1);
    setModalRotate(0);
    setPreviewModal({ url, title, isPdf });
  }

  useEffect(() => {
    if (!file) {
      setFilePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setFilePreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) URL.revokeObjectURL(uploadedPreviewUrl);
    };
  }, [uploadedPreviewUrl]);

  async function handleSubmitProof(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('transferReference', transferRef);
      if (file) formData.append('receipt', file);

      const res = await fetch(`/api/orders/${order.orderCode}/proof`, {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as { order?: OrderWithDetails; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || 'No se pudo enviar el comprobante.');
        setSubmitting(false);
        return;
      }

      if (file) {
        const persistedBlob = URL.createObjectURL(file);
        setUploadedIsPdf(file.type === 'application/pdf');
        setUploadedPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return persistedBlob;
        });
      }
      setReceiptImgError(false);
      setFile(null);
      setOrder(data.order);
      setSuccessMsg(
        '¡Comprobante recibido! Tus números quedaron protegidos en estado Por Confirmar mientras validamos la transferencia.'
      );
      router.refresh();
    } catch {
      setError('Error de red al enviar el comprobante.');
    } finally {
      setSubmitting(false);
    }
  }

  const bank = banksToShow.find((b) => b.id === selectedBankId) || banksToShow[0] || order.bankAccount;

  const whatsappOrderHref = buildWhatsAppSupportLink({
    orderCode: order.orderCode,
    raffleTitle: order.raffle.title,
  });

  async function handleCopyAllBank() {
    if (!bank) return;
    const summary = [
      `Banco: ${bank.bankName}`,
      `Tipo: ${bank.accountType}`,
      `Cuenta: ${bank.accountNumber}`,
      `Titular: ${bank.holderName}`,
      `RUT: ${bank.holderRut}`,
      `Correo: ${bank.email}`,
      `Monto: $${order.totalAmount}`,
      `Comentario: ${order.orderCode}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // Ignorar si clipboard no disponible
    }
  }

  return (
    <div className="space-y-4">
      {/* CABECERA COMPACTA: ESTADO + MONTO + NUMEROS */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
          order.status === 'CONFIRMED'
            ? 'bg-emerald-500/10 border-emerald-500/40'
            : order.status === 'PENDING_REVIEW'
              ? 'bg-amber-500/10 border-amber-500/40'
              : order.status === 'REJECTED' || order.status === 'EXPIRED'
                ? 'bg-rose-500/10 border-rose-500/40'
                : 'bg-[#0C1018] border-white/10'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-num text-xs px-2.5 py-0.5 rounded-lg bg-white/10 text-white font-bold">
                {order.orderCode}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {getStatusLabel(order.status)}
              </span>
              {order.status === 'CONFIRMED' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                  <BadgeCheck className="w-3.5 h-3.5" /> Confirmado en padrón
                </span>
              ) : order.status === 'PENDING_REVIEW' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                  <FileCheck2 className="w-3.5 h-3.5" /> En validación bancaria
                </span>
              ) : null}
            </div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
              {order.raffle.title}
            </h1>
            <p className="text-[11px] text-slate-400">
              {formatDateCL(order.createdAt)} · {order.ticketCount} Sticker(s) Digital(es) + ticket(s)
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 border-white/10 pt-2 sm:pt-0">
            <div className="sm:text-right">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Total a transferir</p>
              <p className="font-mono-num text-2xl sm:text-3xl font-bold text-amber-400 leading-tight">
                {formatCLP(order.totalAmount)}
              </p>
            </div>
            {order.status === 'AWAITING_PROOF' && order.expiresAt && (
              <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 bg-black/30 border border-white/10 px-2.5 py-1 rounded-lg">
                <Clock className="w-3 h-3 text-amber-400" />
                <span>Expira:</span>
                <Countdown targetIso={order.expiresAt} compact />
              </div>
            )}
          </div>
        </div>

        {/* NUMEROS / STICKERS DIGITALES EN TIRA COMPACTA */}
        <div className="pt-2.5 border-t border-white/10">
          {order.tickets.length > 0 ? (
            <OrderStickersStrip
              raffleId={order.raffle.id}
              raffleTitle={order.raffle.title}
              raffleSlug={order.raffle.slug}
              orderCode={order.orderCode}
              tickets={order.tickets}
              canDownloadStickers={canViewStickers && order.status === 'CONFIRMED'}
            />
          ) : (
            <span className="text-xs text-rose-300">
              Números liberados ({getStatusLabel(order.status)}).
              {order.adminNote ? ` Motivo: ${order.adminNote}` : ''}
            </span>
          )}
        </div>
      </div>

      {/* CHECKOUT 2 COLUMNAS COMPACTO: DATOS BANCARIOS + COMPROBANTE */}
      {(order.status === 'AWAITING_PROOF' || order.status === 'PENDING_REVIEW') && (
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-[#0C1018] border border-white/10 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">
                  1. Datos para Transferir
                </h2>
                <p className="text-[11px] text-slate-400">
                  Usa código{' '}
                  <strong className="text-amber-300 font-mono-num">{order.orderCode}</strong> en el
                  comentario de la transferencia.
                </p>
              </div>
              {bank && (
                <button
                  type="button"
                  onClick={handleCopyAllBank}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[11px] font-semibold text-slate-200 transition-colors cursor-pointer"
                >
                  {copiedAll ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  {copiedAll ? 'Datos copiados' : 'Copiar todos los datos'}
                </button>
              )}
            </div>

            {banksToShow.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {banksToShow.map((b) => {
                  const isSelected = bank?.id === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBankId(b.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#FF5A1F]/15 border-[#FF5A1F] text-[#FF7A45]'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {b.bankName}
                    </button>
                  );
                })}
              </div>
            )}

            {bank ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <CopyField label="Banco" value={bank.bankName} />
                <CopyField label="Tipo de Cuenta" value={bank.accountType} />
                <CopyField label="N° de Cuenta" value={bank.accountNumber} highlight />
                <CopyField label="RUT Titular" value={bank.holderRut} />
                <CopyField label="Nombre Titular" value={bank.holderName} className="sm:col-span-2" />
                <CopyField label="Correo" value={bank.email} className="sm:col-span-2" />
                <CopyField label="Monto Exacto" value={String(order.totalAmount)} highlight />
                <CopyField label="Comentario Transferencia" value={order.orderCode} />
              </div>
            ) : whatsappOrderHref ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 space-y-2">
                <p className="text-xs text-emerald-200">
                  Solicita la cuenta bancaria oficial indicando tu código{' '}
                  <strong className="font-mono-num">{order.orderCode}</strong>:
                </p>
                <a
                  href={whatsappOrderHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors"
                >
                  Pedir cuenta por WhatsApp →
                </a>
              </div>
            ) : (
              <p className="text-sm text-amber-300">
                Contacta al administrador por WhatsApp para obtener la cuenta bancaria.
              </p>
            )}
          </div>

          <form
            onSubmit={handleSubmitProof}
            className="lg:col-span-5 rounded-2xl bg-[#0C1018] border border-white/10 p-4 sm:p-5 space-y-3"
          >
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                {order.status === 'PENDING_REVIEW'
                  ? '2. Comprobante Enviado'
                  : '2. Sube tu Comprobante'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {order.status === 'PENDING_REVIEW'
                  ? 'Tu respaldo ya fue recibido. Puedes revisarlo o reemplazarlo si hubo un error.'
                  : 'Al enviarlo se detiene el reloj y tus números quedan reservados en validación.'}
              </p>
            </div>

            {(order.status === 'PENDING_REVIEW' || Boolean(order.receiptUrl)) && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Comprobante guardado
                  </span>
                  {order.transferReference && (
                    <span className="font-mono-num text-[10px] px-2 py-0.5 rounded bg-black/30 text-slate-200 truncate max-w-[150px]">
                      {order.transferReference}
                    </span>
                  )}
                </div>

                {(() => {
                  const previewUrl =
                    uploadedPreviewUrl ||
                    (order.receiptUrl && order.receiptUrl !== 'UPLOADED' ? order.receiptUrl : null);
                  const isPdf = Boolean(
                    order.receiptUrl?.toLowerCase().endsWith('.pdf') ||
                      (uploadedPreviewUrl && uploadedIsPdf)
                  );

                  if (previewUrl && !receiptImgError) {
                    if (isPdf) {
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            openPreviewModal(
                              previewUrl,
                              `Comprobante · ${order.orderCode}`,
                              true
                            )
                          }
                          className="w-full flex items-center justify-between gap-2 rounded-lg bg-[#06090F] border border-white/10 px-3 py-2 text-xs text-slate-200 hover:border-emerald-400/50 cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2 font-medium">
                            <FileText className="w-4 h-4 text-amber-400" />
                            Comprobante PDF adjunto
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-semibold">
                            <Maximize2 className="w-3.5 h-3.5" />
                            Ver
                          </span>
                        </button>
                      );
                    }
                    return (
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            openPreviewModal(
                              previewUrl,
                              `Comprobante · ${order.orderCode}`,
                              false
                            )
                          }
                          className="group relative w-full block rounded-lg overflow-hidden bg-[#06090F] border border-white/10 hover:border-emerald-400/50 transition-colors cursor-pointer"
                        >
                          <img
                            src={previewUrl}
                            alt={`Comprobante pedido ${order.orderCode}`}
                            onError={() => setReceiptImgError(true)}
                            className="w-full max-h-36 object-contain"
                          />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 border border-white/15 text-[11px] font-semibold text-white group-hover:bg-[#FF5A1F] transition-colors">
                            <Maximize2 className="w-3 h-3" />
                            Ampliar
                          </span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <p className="text-[11px] text-slate-300">
                      Archivo recibido en el servidor.{' '}
                      <Link href="/ingresar" className="text-amber-300 underline hover:text-amber-200">
                        Inicia sesión
                      </Link>{' '}
                      con tu cuenta para previsualizar la imagen protegida.
                    </p>
                  );
                })()}
              </div>
            )}

            <div>
              <label htmlFor="tx-ref" className="block text-xs font-medium text-slate-300 mb-1">
                N° de Operación / Banco Origen *
              </label>
              <input
                id="tx-ref"
                value={transferRef}
                onChange={(e) => setTransferRef(e.target.value)}
                placeholder={`Ej: OP-994120 · ${bank?.bankName || 'Banco de Chile'}`}
                className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="tx-file" className="block text-xs font-medium text-slate-300">
                {order.status === 'PENDING_REVIEW'
                  ? 'Reemplazar imagen o PDF (opcional, máx. 5 MB)'
                  : 'Captura o PDF del comprobante (máx. 5 MB)'}
              </label>

              {file ? (
                <div className="rounded-xl border border-amber-400/50 bg-amber-500/[0.06] p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-amber-300 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {(file.size / 1024).toFixed(0)} KB · Listo para enviar
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      aria-label="Quitar archivo seleccionado"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {filePreviewUrl &&
                    (file.type === 'application/pdf' ? (
                      <button
                        type="button"
                        onClick={() => openPreviewModal(filePreviewUrl, file.name, true)}
                        className="w-full flex items-center justify-between gap-2 rounded-lg bg-[#06090F] border border-white/10 px-3 py-2 text-xs text-slate-200 hover:border-amber-400/50 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <FileText className="w-4 h-4 text-amber-400" />
                          Previsualizar PDF seleccionado
                        </span>
                        <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openPreviewModal(filePreviewUrl, file.name, false)}
                        className="group relative w-full block rounded-lg overflow-hidden bg-[#06090F] border border-white/10 hover:border-amber-400/50 cursor-pointer"
                      >
                        <img
                          src={filePreviewUrl}
                          alt="Vista previa del comprobante seleccionado"
                          className="w-full max-h-36 object-contain"
                        />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 border border-white/15 text-[11px] font-semibold text-white group-hover:bg-[#FF5A1F] transition-colors">
                          <Maximize2 className="w-3 h-3" />
                          Ampliar
                        </span>
                      </button>
                    ))}
                </div>
              ) : (
                <label
                  htmlFor="tx-file"
                  className="flex items-center gap-3 rounded-xl border-2 border-dashed border-white/15 hover:border-amber-400/60 bg-[#06090F] px-3.5 py-3 cursor-pointer transition-colors"
                >
                  <Upload className="w-5 h-5 text-amber-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-slate-200 truncate">
                      Toca aquí para adjuntar imagen o PDF
                    </p>
                    <p className="text-[10px] text-slate-400">JPG, PNG, WEBP o PDF</p>
                  </div>
                  <input
                    id="tx-file"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {successMsg && (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-xs text-emerald-200">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 studio-glow cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Enviando comprobante...
                </>
              ) : order.status === 'PENDING_REVIEW' ? (
                'Actualizar Comprobante / Referencia'
              ) : (
                'Ya Transferí · Enviar Comprobante'
              )}
            </button>
          </form>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
        <Link href={`/rifa/${order.raffle.slug}`} className="text-slate-400 hover:text-white">
          ← Volver a la rifa
        </Link>
        {whatsappOrderHref && (
          <a
            href={whatsappOrderHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-emerald-300 underline"
          >
            ¿Dudas con {order.orderCode}? WhatsApp
          </a>
        )}
        <Link href="/mis-tickets" className="font-semibold text-amber-400 hover:text-amber-300">
          Ir a Mis Stickers →
        </Link>
      </div>

      {/* MODAL LIGHTBOX DE PREVISUALIZACIÓN DE COMPROBANTE */}
      {previewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewModal.title}
          onClick={() => setPreviewModal(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-[#0C1018] border border-white/15 flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 bg-[#0E131D] border-b border-white/10">
              <p className="font-display text-sm font-bold text-white truncate">
                {previewModal.title}
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                {!previewModal.isPdf && (
                  <>
                    <button
                      type="button"
                      onClick={() => setModalZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                      aria-label="Alejar comprobante"
                      className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono-num text-[11px] text-slate-300 w-10 text-center">
                      {Math.round(modalZoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setModalZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
                      aria-label="Acercar comprobante"
                      className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalRotate((r) => (r + 90) % 360)}
                      aria-label="Rotar comprobante"
                      className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center justify-center cursor-pointer"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewModal(null)}
                  aria-label="Cerrar vista previa"
                  className="h-8 w-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500/40 text-rose-200 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden bg-[#05070B] p-2 sm:p-4 flex items-center justify-center h-[68vh] sm:h-[72vh]">
              {previewModal.isPdf ? (
                <iframe
                  src={previewModal.url}
                  title={previewModal.title}
                  className="w-full h-full rounded-xl border border-white/10 bg-white"
                />
              ) : (
                <ZoomableReceiptViewer
                  src={previewModal.url}
                  alt={previewModal.title}
                  zoom={modalZoom}
                  rotation={modalRotate}
                  onZoomChange={setModalZoom}
                  imgClassName="max-w-full max-h-[62vh] object-contain rounded-lg select-none"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
