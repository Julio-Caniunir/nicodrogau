'use client';

import { useEffect, useState } from 'react';
import { Film, ImagePlus, Loader2, Play, ShieldCheck, Star, Trash2, Upload, X } from 'lucide-react';
import { MaterialDateTimePicker } from '@/components/MaterialDateTimePicker';
import { optimizeMediaFile } from '@/lib/client-media-compress';
import {
  formatFileSize,
  isVideoFileName,
  isVideoUrl,
  MAX_GALLERY_VIDEOS,
  MAX_MEDIA_BYTES,
} from '@/lib/media';
import type {
  BankAccountRecord,
  RafflePublicSummary,
  RaffleSelectionMode,
} from '@/types/domain';

export function RaffleFormModal({
  open,
  editingRaffle,
  banks,
  onClose,
  onSaved,
}: {
  open: boolean;
  editingRaffle: RafflePublicSummary | null;
  banks: BankAccountRecord[];
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [prizeImageUrl, setPrizeImageUrl] = useState('/images/brand/logo-nicodograu.webp');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [ticketPrice, setTicketPrice] = useState(5000);
  const [totalTickets, setTotalTickets] = useState(1000);
  const [selectionMode, setSelectionMode] = useState<RaffleSelectionMode>('BOTH');
  const [reservationMinutes, setReservationMinutes] = useState(15);
  const [startsAt, setStartsAt] = useState('');
  const [drawDate, setDrawDate] = useState('');
  const [bankAccountId, setBankAccountId] = useState(banks[0]?.id || '');
  const [isFeatured, setIsFeatured] = useState(false);

  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingRaffle) {
      setTitle(editingRaffle.title);
      setSubtitle(editingRaffle.subtitle);
      setDescription(editingRaffle.description);
      const mainImg = editingRaffle.prizeImageUrl || '/images/brand/logo-nicodograu.webp';
      setPrizeImageUrl(mainImg);
      const initialGallery =
        editingRaffle.galleryImages && editingRaffle.galleryImages.length > 0
          ? editingRaffle.galleryImages
          : [mainImg];
      setGalleryImages(initialGallery);
      setTicketPrice(editingRaffle.ticketPrice);
      setTotalTickets(editingRaffle.totalTickets);
      setSelectionMode(editingRaffle.selectionMode);
      setReservationMinutes(editingRaffle.reservationMinutes);
      setStartsAt(
        editingRaffle.startsAt ? new Date(editingRaffle.startsAt).toISOString().slice(0, 16) : ''
      );
      setDrawDate(new Date(editingRaffle.drawDate).toISOString().slice(0, 16));
      setBankAccountId(editingRaffle.bankAccountId || banks[0]?.id || '');
      setIsFeatured(editingRaffle.isFeatured);
    } else {
      setTitle('');
      setSubtitle('');
      setDescription('');
      setPrizeImageUrl('/images/brand/logo-nicodograu.webp');
      setGalleryImages([]);
      setTicketPrice(5000);
      setTotalTickets(1000);
      setSelectionMode('BOTH');
      setReservationMinutes(15);
      setStartsAt('');
      setDrawDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16));
      setBankAccountId(banks[0]?.id || '');
      setIsFeatured(false);
    }
  }, [banks, editingRaffle, open]);

  if (!open) return null;

  async function uploadFiles(files: FileList): Promise<string[]> {
    const formData = new FormData();
    let totalSaved = 0;
    const processed: File[] = [];
    for (const rawFile of Array.from(files)) {
      const { file: optFile, savedBytes } = await optimizeMediaFile(rawFile, (label) =>
        setUploadStatus(label)
      );
      if (optFile.size > MAX_MEDIA_BYTES) {
        throw new Error(
          `"${rawFile.name}" sigue pesando ${formatFileSize(optFile.size)} (máx. 15 MB).`
        );
      }
      totalSaved += savedBytes;
      processed.push(optFile);
    }
    setUploadStatus('Subiendo...');
    processed.forEach((f) => formData.append('files', f));
    const res = await fetch('/api/admin/upload-image', {
      method: 'POST',
      body: formData,
    });
    const data = (await res.json()) as { urls?: string[]; error?: string };
    if (!res.ok || !data.urls) {
      throw new Error(data.error || 'No se pudieron subir los archivos.');
    }
    if (totalSaved > 10 * 1024) {
      setSavedNote(`Optimizado automáticamente: -${formatFileSize(totalSaved)}`);
    } else {
      setSavedNote(null);
    }
    setUploadStatus(null);
    return data.urls;
  }

  async function handleMainUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setSavedNote(null);
    setUploadingMain(true);
    try {
      const urls = await uploadFiles(files);
      if (urls[0]) {
        setPrizeImageUrl(urls[0]);
        setGalleryImages((prev) => Array.from(new Set([urls[0], ...prev])));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir imagen principal.');
    } finally {
      setUploadingMain(false);
      setUploadStatus(null);
      e.target.value = '';
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setSavedNote(null);

    const fileArr = Array.from(files);
    const existingVideos = galleryImages.filter(isVideoUrl).length;
    const incomingVideos = fileArr.filter((f) => isVideoFileName(f.name)).length;
    if (existingVideos + incomingVideos > MAX_GALLERY_VIDEOS) {
      setError(`Solo puedes tener hasta ${MAX_GALLERY_VIDEOS} videos por rifa (tienes ${existingVideos}).`);
      e.target.value = '';
      return;
    }

    setUploadingGallery(true);
    try {
      const urls = await uploadFiles(files);
      setGalleryImages((prev) => Array.from(new Set([...prev, ...urls])));
      const firstPhoto = urls.find((u) => !isVideoUrl(u));
      if (!prizeImageUrl && firstPhoto) {
        setPrizeImageUrl(firstPhoto);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir galería.');
    } finally {
      setUploadingGallery(false);
      setUploadStatus(null);
      e.target.value = '';
    }
  }

  function removeGalleryImage(url: string) {
    setGalleryImages((prev) => {
      const next = prev.filter((item) => item !== url);
      if (prizeImageUrl === url) {
        setPrizeImageUrl(next[0] || '/images/brand/logo-nicodograu.webp');
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const finalGallery = Array.from(
        new Set([prizeImageUrl.trim(), ...galleryImages].filter(Boolean))
      );

      if (editingRaffle) {
        const res = await fetch(`/api/admin/raffles/${editingRaffle.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            subtitle,
            description,
            prizeImageUrl: prizeImageUrl.trim() || finalGallery[0] || null,
            galleryImages: finalGallery,
            ticketPrice,
            selectionMode,
            reservationMinutes,
            startsAt: startsAt ? new Date(startsAt).toISOString() : null,
            drawDate: new Date(drawDate).toISOString(),
            drawMethod: 'PROVABLY_FAIR',
            bankAccountId: bankAccountId || null,
            isFeatured,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setError(data.error || 'Error al actualizar la rifa.');
          setSaving(false);
          return;
        }
        await onSaved(`Rifa "${title}" actualizada correctamente.`);
        onClose();
      } else {
        const res = await fetch('/api/raffles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            subtitle,
            description,
            prizeImageUrl:
              prizeImageUrl.trim() || finalGallery[0] || '/images/brand/logo-nicodograu.webp',
            galleryImages: finalGallery,
            ticketPrice,
            totalTickets,
            selectionMode,
            reservationMinutes,
            status: 'ACTIVE',
            drawDate: new Date(drawDate).toISOString(),
            drawMethod: 'PROVABLY_FAIR',
            bankAccountId: bankAccountId || null,
            isFeatured,
            packs: [
              { label: '1 Ticket', quantity: 1, price: ticketPrice, isFeatured: false },
              {
                label: 'Pack 3 Tickets',
                quantity: 3,
                price: Math.round(ticketPrice * 2.7),
                isFeatured: false,
              },
              {
                label: 'Pack 5 Tickets',
                quantity: 5,
                price: Math.round(ticketPrice * 4.2),
                isFeatured: true,
              },
              {
                label: 'Pack 10 Tickets',
                quantity: 10,
                price: Math.round(ticketPrice * 8),
                isFeatured: false,
              },
            ],
          }),
        });
        const data = (await res.json()) as { raffle?: RafflePublicSummary; error?: string };
        if (!res.ok || !data.raffle) {
          setError(data.error || 'Error al crear la rifa.');
          setSaving(false);
          return;
        }
        await onSaved(`Nueva rifa "${data.raffle.title}" creada y activa en paralelo.`);
        onClose();
      }
    } catch {
      setError('Error de conexión al guardar la rifa.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-w-5xl w-full rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl overflow-hidden max-h-[94dvh] flex flex-col"
      >
        {/* Cabecera fija */}
        <div className="px-5 sm:px-6 py-4 border-b border-white/10 bg-[#090C12] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
              {editingRaffle ? 'Editar Rifa y Fotos' : 'Crear Nueva Rifa Independiente'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Configura portada, galería, valores y fecha del sorteo en un solo lugar.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido en 2 columnas en desktop */}
        <div className="p-5 sm:p-6 overflow-y-auto grid lg:grid-cols-12 gap-5">
          {/* COLUMNA IZQUIERDA: Medios y visibilidad */}
          <div className="lg:col-span-5 space-y-4">
            {/* IMAGEN PRINCIPAL */}
            <div className="rounded-2xl bg-[#06090F] border border-white/10 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white">
                  Imagen Principal (Portada)
                </span>
                <label className="px-3 py-1.5 rounded-xl bg-[#FF5A1F] hover:brightness-110 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  {uploadingMain ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploadingMain ? 'Subiendo...' : 'Subir'}
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleMainUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#0A0E16]">
                {prizeImageUrl ? (
                  <img
                    src={prizeImageUrl}
                    alt="Vista previa principal"
                    className={`w-full h-full ${
                      prizeImageUrl.includes('/logo-nicodograu')
                        ? 'object-contain p-6'
                        : 'object-cover'
                    }`}
                  />
                ) : null}
              </div>
            </div>

            {/* GALERIA DE IMAGENES Y VIDEOS */}
            <div className="rounded-2xl bg-[#06090F] border border-white/10 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-white">
                    Galería del Premio ({galleryImages.length})
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Fotos JPG/PNG/WEBP o hasta <strong className="text-slate-200">{MAX_GALLERY_VIDEOS} videos MP4/WEBM</strong> (máx. 15 MB c/u · se optimizan solos).{' '}
                    <span className="text-[#FF8A5C] font-mono-num">
                      {galleryImages.filter(isVideoUrl).length}/{MAX_GALLERY_VIDEOS} videos
                    </span>
                  </p>
                </div>
                <label className="shrink-0 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  {uploadingGallery ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="w-3.5 h-3.5 text-[#FF7A45]" />
                  )}
                  {uploadingGallery ? uploadStatus || 'Optimizando...' : 'Añadir'}
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp,.mp4,.webm"
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {savedNote && (
                <p className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                  {savedNote}
                </p>
              )}

              {galleryImages.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {galleryImages.map((url) => {
                    const isVid = isVideoUrl(url);
                    const isMain = !isVid && prizeImageUrl === url;
                    return (
                      <div
                        key={url}
                        className={`relative group aspect-[16/10] rounded-xl overflow-hidden border bg-[#0A0E16] ${
                          isMain ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]/40' : 'border-white/15'
                        }`}
                      >
                        {isVid ? (
                          <>
                            <video
                              src={url}
                              muted
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-cover"
                            />
                            <span className="pointer-events-none absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/80 border border-white/15 text-[9px] font-bold text-[#FF8A5C]">
                              <Film className="w-2.5 h-2.5" />
                              VIDEO
                            </span>
                            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                              <span className="w-7 h-7 rounded-full bg-black/65 border border-white/25 flex items-center justify-center text-white">
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              </span>
                            </span>
                          </>
                        ) : (
                          <img src={url} alt="Foto galería" className="w-full h-full object-cover" />
                        )}
                        <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                          {!isVid && (
                            <button
                              type="button"
                              onClick={() => setPrizeImageUrl(url)}
                              title="Usar como imagen principal"
                              className="p-1.5 rounded-lg bg-[#FF5A1F] text-white cursor-pointer"
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(url)}
                            title="Quitar de la galería"
                            className="p-1.5 rounded-lg bg-rose-600 text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 text-center py-3 rounded-xl border border-dashed border-white/10">
                  Sin fotos ni videos extra por ahora.
                </p>
              )}
            </div>

            <label className="rounded-2xl bg-[#06090F] border border-white/10 px-4 py-3 flex items-center gap-3 text-xs text-slate-200 cursor-pointer hover:border-[#FF5A1F]/40 transition-colors">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#FF5A1F] rounded"
              />
              <div>
                <p className="font-semibold text-white">Rifa destacada en portada</p>
                <p className="text-[11px] text-slate-400">
                  Aparecerá en el banner principal del inicio.
                </p>
              </div>
            </label>
          </div>

          {/* COLUMNA DERECHA: Datos y parámetros */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-3.5 rounded-2xl bg-[#06090F]/70 border border-white/10 p-4 sm:p-5">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Título del premio *
                </label>
                <input
                  required
                  placeholder="Ej: KTM Duke Edición Do Grau + $1.000.000"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Subtítulo corto *
                </label>
                <input
                  required
                  placeholder="Ej: Gran Sorteo Principal · 1.000 números únicos (000 al 999)"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Descripción y bases resumidas
                </label>
                <textarea
                  rows={4}
                  placeholder="Detalles del premio, entrega y condiciones principales..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm text-white resize-y"
                />
              </div>
            </div>

            <div className="space-y-3.5 rounded-2xl bg-[#06090F]/70 border border-white/10 p-4 sm:p-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Precio CLP</label>
                  <input
                    type="number"
                    min={500}
                    required
                    value={ticketPrice}
                    onChange={(e) => setTicketPrice(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm font-mono-num text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Total números</label>
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    required
                    disabled={Boolean(editingRaffle)}
                    value={totalTickets}
                    onChange={(e) => setTotalTickets(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm font-mono-num text-white disabled:opacity-50"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[11px] text-slate-400 mb-1">Minutos reserva</label>
                  <input
                    type="number"
                    min={5}
                    max={1440}
                    required
                    value={reservationMinutes}
                    onChange={(e) => setReservationMinutes(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 focus:border-[#FF5A1F] focus:outline-none text-sm font-mono-num text-white"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Modo de selección</label>
                  <select
                    value={selectionMode}
                    onChange={(e) => setSelectionMode(e.target.value as RaffleSelectionMode)}
                    className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 text-xs text-white focus:border-[#FF5A1F] focus:outline-none"
                  >
                    <option value="BOTH">Packs Aleatorios + Grilla Manual</option>
                    <option value="RANDOM">Solo Packs Aleatorios</option>
                    <option value="MANUAL">Solo Grilla Manual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Método de Sorteador</label>
                  <div className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    Sobre Sellado (Provably Fair)
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Fecha estimada sorteo
                  </label>
                  <MaterialDateTimePicker value={drawDate} onChange={setDrawDate} required />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Cuenta Bancaria</label>
                  <select
                    value={bankAccountId}
                    onChange={(e) => setBankAccountId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 text-xs text-white focus:border-[#FF5A1F] focus:outline-none"
                  >
                    {banks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bankName} ({b.accountNumber})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-[#0C1018]/80 border border-white/10 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-white">
                      Programar apertura automática <span className="text-slate-500 font-normal">(opcional)</span>
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Si eliges una fecha futura, quedará guardada y se activará sola ese día.
                    </p>
                  </div>
                  {startsAt ? (
                    <button
                      type="button"
                      onClick={() => setStartsAt('')}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
                    >
                      Publicar ahora
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const d = new Date();
                        d.setDate(d.getDate() + 1);
                        d.setHours(12, 0, 0, 0);
                        setStartsAt(d.toISOString().slice(0, 16));
                      }}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-300 cursor-pointer"
                    >
                      + Programar fecha
                    </button>
                  )}
                </div>
                {startsAt && (
                  <MaterialDateTimePicker value={startsAt} onChange={setStartsAt} />
                )}
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Footer fijo */}
        <div className="px-5 sm:px-6 py-4 border-t border-white/10 bg-[#090C12] flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || uploadingMain || uploadingGallery}
            className="min-h-[44px] px-6 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-sm cursor-pointer studio-glow transition-all"
          >
            {saving
              ? 'Guardando...'
              : editingRaffle
                ? startsAt && new Date(startsAt).getTime() > Date.now()
                  ? 'Guardar Rifa Programada'
                  : 'Guardar Cambios de Rifa'
                : startsAt && new Date(startsAt).getTime() > Date.now()
                  ? 'Programar Nueva Rifa'
                  : 'Publicar Nueva Rifa Activa'}
          </button>
        </div>
      </form>
    </div>
  );
}
