import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Lock, ShieldCheck, Ticket } from 'lucide-react';
import { Countdown } from '@/components/Countdown';
import { PrizeGallery } from '@/components/PrizeGallery';
import { RaffleBuyerClient } from '@/components/RaffleBuyerClient';
import { getSessionPayload, sanitizeUser } from '@/lib/auth';
import { getOccupiedNumbersForRaffle, getRaffleBySlug, getUserById } from '@/lib/db';
import { formatCLP, formatDateCL, getDrawMethodLabel, getStatusLabel } from '@/lib/format';

export const dynamic = 'force-dynamic';

const GARAGE_GALLERY = [
  '/images/garage/studio-side-1.webp',
  '/images/garage/hero-front.webp',
  '/images/garage/studio-side-2.webp',
  '/images/garage/wheelie-road-1.webp',
  '/images/garage/wheelie-road-2.webp',
  '/images/garage/wheelie-sunset.webp',
];

export default async function RaffleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const raffle = await getRaffleBySlug(slug);
  if (!raffle) notFound();

  const occupied = await getOccupiedNumbersForRaffle(raffle.id, false);
  const session = await getSessionPayload();
  const userRecord = session ? await getUserById(session.sub) : null;
  const currentUser = userRecord ? sanitizeUser(userRecord) : null;

  const gallery =
    raffle.galleryImages && raffle.galleryImages.length > 0
      ? raffle.galleryImages
      : (raffle.prizeImageUrl || '').includes('/images/garage/')
        ? GARAGE_GALLERY
        : [];

  const soldOrReserved = Math.max(0, raffle.totalTickets - raffle.availableCount);
  const progressPct =
    raffle.totalTickets > 0
      ? Math.min(100, Math.round((soldOrReserved / raffle.totalTickets) * 100))
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
      {/* BARRA SUPERIOR COMPACTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a sorteos
        </Link>
        <Link
          href={`/sorteo/${raffle.slug}`}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors"
        >
          <Lock className="w-3.5 h-3.5 text-[#FF5A1F]" />
          Padrón Auditado y Sorteador
        </Link>
      </div>

      {/* CABECERA ALINEADA 7/5 CON LAS COLUMNAS DE ABAJO */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-[#0D1118] border border-white/10 p-3.5 sm:p-4">
          <PrizeGallery
            mainImage={raffle.prizeImageUrl || '/images/garage/studio-side-1.webp'}
            title={raffle.title}
            gallery={gallery}
          />
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-[#0D1118] border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                {getStatusLabel(raffle.status)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-[11px] inline-flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-[#FF5A1F]" />
                {formatDateCL(raffle.drawDate)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 text-[#FF7A45] text-[11px] font-mono-num font-bold inline-flex items-center gap-1">
                <Ticket className="w-3 h-3" />
                {formatCLP(raffle.ticketPrice)} c/u
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                {raffle.title}
              </h1>
              {raffle.subtitle && (
                <p className="text-xs font-medium text-[#FF7A45] mt-1">{raffle.subtitle}</p>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-4">
              {raffle.description}
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Disponibilidad del padrón</span>
                <span className="font-mono-num font-semibold text-white">
                  {raffle.availableCount} / {raffle.totalTickets} libres ({progressPct}% ocupado)
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#E11D48]"
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
            </div>

            <Countdown targetIso={raffle.drawDate} />

            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                {getDrawMethodLabel(raffle.drawMethod)}
              </span>
              <span>Sticker Digital + Ticket</span>
            </div>
          </div>
        </div>
      </section>

      <RaffleBuyerClient raffle={raffle} occupied={occupied} currentUser={currentUser} />
    </div>
  );
}
