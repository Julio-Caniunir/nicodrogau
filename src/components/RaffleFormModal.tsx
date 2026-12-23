'use client';

import { useEffect, useState } from 'react';
import { ImagePlus, Loader2, Star, Trash2, Upload, X } from 'lucide-react';
import type {
  BankAccountRecord,
  DrawMethod,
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
  const [prizeImageUrl, setPrizeImageUrl] = useState('/images/garage/studio-side-1.webp');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [ticketPrice, setTicketPrice] = useState(5000);
  const [totalTickets, setTotalTickets] = useState(1000);
  const [selectionMode, setSelectionMode] = useState<RaffleSelectionMode>('BOTH');
  const [reservationMinutes, setReservationMinutes] = useState(15);
  const [drawDate, setDrawDate] = useState('');
  const [drawMethod, setDrawMethod] = useState<DrawMethod>('PROVABLY_FAIR');
  const [bankAccountId, setBankAccountId] = useState(banks[0]?.id || '');
  const [isFeatured, setIsFeatured] = useState(false);

  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingRaffle) {
      setTitle(editingRaffle.title);
      setSubtitle(editingRaffle.subtitle);
      setDescription(editingRaffle.description);
      const mainImg = editingRaffle.prizeImageUrl || '/images/garage/studio-side-1.webp';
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
      setDrawDate(new Date(editingRaffle.drawDate).toISOString().slice(0, 16));
      setDrawMethod(editingRaffle.drawMethod);
      setBankAccountId(editingRaffle.bankAccountId || banks[0]?.id || '');
      setIsFeatured(editingRaffle.isFeatured);
    } else {
      setTitle('');
      setSubtitle('');
      setDescription('');
      setPrizeImageUrl('/images/garage/studio-side-1.webp');
      setGalleryImages([]);
      setTicketPrice(5000);
      setTotalTickets(1000);
      setSelectionMode('BOTH');
      setReservationMinutes(15);
      setDrawDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16));
      setDrawMethod('PROVABLY_FAIR');
      setBankAccountId(banks[0]?.id || '');
      setIsFeatured(false);
    }
  }, [banks, editingRaffle, open]);

  if (!open) return null;

  async function uploadFiles(files: FileList): Promise<string[]> {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append('files', f));
    const res = await fetch('/api/admin/upload-image', {
      method: 'POST',
      body: formData,
    });
    const data = (await res.json()) as { urls?: string[]; error?: string };
    if (!res.ok || !data.urls) {
      throw new Error(data.error || 'No se pudieron subir las imágenes.');
    }
    return data.urls;
  }

  async function handleMainUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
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
      e.target.value = '';
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setUploadingGallery(true);
    try {
      const urls = await uploadFiles(files);
      setGalleryImages((prev) => Array.from(new Set([...prev, ...urls])));
      if (!prizeImageUrl && urls[0]) {
        setPrizeImageUrl(urls[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir galería.');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  }

  function removeGalleryImage(url: string) {
    setGalleryImages((prev) => {
      const next = prev.filter((item) => item !== url);
      if (prizeImageUrl === url) {
        setPrizeImageUrl(next[0] || '/images/garage/studio-side-1.webp');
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
            drawDate: new Date(drawDate).toISOString(),
            drawMethod,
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
            prizeImageUrl: prizeImageUrl.trim() || finalGallery[0] || '/images/garage/studio-side-1.webp',
            galleryImages: finalGallery,
            ticketPrice,
            totalTickets,
            selectionMode,
            reservationMinutes,
            status: 'ACTIVE',
            drawDate: new Date(drawDate).toISOString(),
            drawMethod,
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
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-w-2xl w-full rounded-3xl bg-[#0C1018] border border-white/15 p-6 space-y-4 my-8"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-white">
            {editingRaffle ? 'Editar Rifa y Fotos' : 'Crear Nueva Rifa Independiente'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* IMAGEN PRINCIPAL */}
        <div className="rounded-2xl bg-[#06090F] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">
              Imagen Principal (Portada y Tarjeta)
            </span>
            <label className="px-3 py-1.5 rounded-xl bg-[#FF5A1F] hover:brightness-110 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer">
              {uploadingMain ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {uploadingMain ? 'Subiendo...' : 'Subir Imagen Principal'}
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleMainUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-full sm:w-40 aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-black shrink-0">
              {prizeImageUrl ? (
                <img
                  src={prizeImageUrl}
                  alt="Vista previa principal"
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>
            <input
              value={prizeImageUrl}
              onChange={(e) => setPrizeImageUrl(e.target.value)}
              placeholder="URL o ruta de imagen principal..."
              className="w-full h-10 px-3 rounded-xl bg-[#0C1018] border border-white/15 text-xs text-slate-200 font-mono-num"
            />
          </div>
        </div>

        {/* GALERIA DE IMAGENES */}
        <div className="rounded-2xl bg-[#06090F] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-white">
                Galería de Fotos del Premio ({galleryImages.length})
              </span>
              <p className="text-[11px] text-slate-400">
                Puedes subir varias fotos juntas. Toca la estrella para fijar cualquiera como principal.
              </p>
            </div>
            <label className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer">
              {uploadingGallery ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5 text-[#FF7A45]" />
              )}
              {uploadingGallery ? 'Subiendo...' : 'Subir a Galería'}
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp"
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </label>
          </div>

          {galleryImages.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {galleryImages.map((url) => {
                const isMain = prizeImageUrl === url;
                return (
                  <div
                    key={url}
                    className={`relative group aspect-[16/10] rounded-xl overflow-hidden border ${
                      isMain ? 'border-[#FF5A1F] ring-2 ring-[#FF5A1F]/40' : 'border-white/15'
                    }`}
                  >
                    <img src={url} alt="Foto galería" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPrizeImageUrl(url)}
                        title="Usar como imagen principal"
                        className="p-1.5 rounded-lg bg-[#FF5A1F] text-white cursor-pointer"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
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
          )}
        </div>

        <input
          required
          placeholder="Título del premio (ej: iPhone 16 Pro Max + $500.000)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
        />
        <input
          required
          placeholder="Subtítulo corto"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
        />
        <textarea
          rows={3}
          placeholder="Descripción y bases resumidas"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Precio CLP</label>
            <input
              type="number"
              min={500}
              required
              value={ticketPrice}
              onChange={(e) => setTicketPrice(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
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
              className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Minutos reserva</label>
            <input
              type="number"
              min={5}
              max={1440}
              required
              value={reservationMinutes}
              onChange={(e) => setReservationMinutes(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Modo de selección</label>
            <select
              value={selectionMode}
              onChange={(e) => setSelectionMode(e.target.value as RaffleSelectionMode)}
              className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-xs text-white"
            >
              <option value="BOTH">Packs Aleatorios + Grilla Manual</option>
              <option value="RANDOM">Solo Packs Aleatorios</option>
              <option value="MANUAL">Solo Grilla Manual</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Método de Sorteador</label>
            <select
              value={drawMethod}
              onChange={(e) => setDrawMethod(e.target.value as DrawMethod)}
              className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-xs text-white"
            >
              <option value="PROVABLY_FAIR">Sobre Sellado (Provably Fair)</option>
              <option value="OFFICIAL_LOTTERY">Lotería Oficial Externa</option>
              <option value="LIVE_LOCK">Tómbola Web Única en Vivo</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Fecha estimada sorteo</label>
            <input
              type="datetime-local"
              required
              value={drawDate}
              onChange={(e) => setDrawDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Cuenta Bancaria</label>
            <select
              value={bankAccountId}
              onChange={(e) => setBankAccountId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#06090F] border border-white/15 text-xs text-white"
            >
              {banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.bankName} ({b.accountNumber})
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          Marcar como Rifa Destacada en la portada
        </label>

        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={saving || uploadingMain || uploadingGallery}
          className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
        >
          {saving
            ? 'Guardando...'
            : editingRaffle
              ? 'Guardar Cambios de Rifa'
              : 'Publicar Nueva Rifa Activa'}
        </button>
      </form>
    </div>
  );
}
