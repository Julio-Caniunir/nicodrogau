import Link from 'next/link';
import { ArrowRight, Calendar, CheckCircle2, Clock, Images, Trophy } from 'lucide-react';
import { Countdown } from '@/components/Countdown';
import { RaffleReminderButton } from '@/components/RaffleReminderButton';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import { isVideoUrl } from '@/lib/media';
import type { RafflePublicSummary } from '@/types/domain';

export function RaffleCard({ raffle }: { raffle: RafflePublicSummary }) {
  const soldPct = Math.min(
    100,
    Math.round(((raffle.confirmedCount + raffle.reservedCount) / raffle.totalTickets) * 100)
  );
  const confirmedPct = Math.min(
    100,
    Math.round((raffle.confirmedCount / raffle.totalTickets) * 100)
  );
  const allMedia = Array.from(
    new Set([raffle.prizeImageUrl, ...(raffle.galleryImages || [])].filter(Boolean) as string[])
  );
  const photoCount = allMedia.filter((u) => !isVideoUrl(u)).length;
  const videoCount = allMedia.filter(isVideoUrl).length;
  const coverImage =
    (!isVideoUrl(raffle.prizeImageUrl) && raffle.prizeImageUrl) ||
    allMedia.find((u) => !isVideoUrl(u)) ||
    '/images/brand/logo-nicodograu.webp';

  return (
    <article className="group h-full rounded-2xl bg-[#0D1118] border border-white/10 overflow-hidden flex flex-col hover:border-[#FF5A1F]/50 transition-all shadow-xl">
      <div className="relative aspect-[16/10] bg-[#07090E] overflow-hidden">
        <img
          src={coverImage}
          alt={raffle.title}
          className={`w-full h-full transition-transform duration-500 ${
            coverImage.includes('/logo-nicodograu')
              ? 'object-contain p-8 group-hover:scale-[1.04]'
              : 'object-cover group-hover:scale-[1.03]'
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D1118] via-transparent to-black/25"
        />
        {/* Esquina superior izquierda libre para no tapar el logo estampado en fotos */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${
              raffle.status === 'ACTIVE'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : raffle.status === 'DRAWN'
                  ? 'bg-[#FF5A1F]/25 text-orange-200 border-[#FF5A1F]/50'
                  : 'bg-slate-900/85 text-slate-300 border-white/10'
            }`}
          >
            {getStatusLabel(raffle.status)}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          {photoCount + videoCount > 1 || videoCount > 0 ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/15 text-[11px] font-semibold text-slate-200 backdrop-blur-md">
              <Images className="w-3.5 h-3.5 text-[#FF7A45]" />
              {videoCount > 0
                ? `${photoCount} fotos · ${videoCount} video${videoCount === 1 ? '' : 's'}`
                : `${photoCount} fotos`}
            </span>
          ) : (
            <span />
          )}
          <div className="px-3 py-1 rounded-lg bg-slate-950/90 border border-[#FF5A1F]/40 font-mono-num text-sm font-bold text-[#FF7A45]">
            {formatCLP(raffle.ticketPrice)} / ticket
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h3 className="font-display text-lg font-bold text-white leading-snug line-clamp-2 min-h-[3.1rem]">
            {raffle.title}
          </h3>
          <p className="text-sm text-slate-400 leading-snug line-clamp-2 min-h-[2.5rem]">
            {raffle.subtitle}
          </p>
        </div>

        <div className="mt-auto space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Avance de la rifa</span>
            <span className="font-mono-num text-slate-200 font-semibold">
              {raffle.confirmedCount + raffle.reservedCount} / {raffle.totalTickets} ({soldPct}%)
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-white/5 overflow-hidden flex">
            <div
              className="bg-emerald-500 transition-all"
              style={{ width: `${confirmedPct}%` }}
              title="Confirmados"
            />
            <div
              className="bg-[#FF5A1F]/85 transition-all"
              style={{ width: `${Math.max(0, soldPct - confirmedPct)}%` }}
              title="Reservados / Por confirmar"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {raffle.confirmedCount} confirmados
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatDateCL(raffle.drawDate)}
            </span>
          </div>
          <div className="h-11 flex items-center justify-between gap-2 rounded-xl bg-[#07090E] border border-white/10 px-3">
            {raffle.status !== 'DRAWN' ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  Sorteo en
                </span>
                <Countdown targetIso={raffle.drawDate} compact />
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <Trophy className="w-3.5 h-3.5 text-[#FF7A45]" />
                  Estado
                </span>
                <span className="text-xs font-semibold text-orange-200">Sorteo finalizado</span>
              </>
            )}
          </div>
        </div>

        <div className="pt-1 flex items-center gap-2">
          {raffle.status === 'DRAWN' ? (
            <Link
              href={`/sorteo/${raffle.slug}`}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/40 text-orange-200 font-semibold text-sm hover:bg-[#FF5A1F]/25 transition-colors"
            >
              <Trophy className="w-4 h-4" />
              Ver Ganador (#{raffle.winnerNumber})
            </Link>
          ) : raffle.status === 'CLOSED' ? (
            <>
              <Link
                href={`/sorteo/${raffle.slug}`}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 font-semibold text-sm hover:bg-amber-500/25 transition-colors"
              >
                <Clock className="w-4 h-4" />
                Ver Padrón
              </Link>
              <RaffleReminderButton
                raffleSlug={raffle.slug}
                raffleTitle={raffle.title}
                drawDate={raffle.drawDate}
                variant="compact"
              />
            </>
          ) : raffle.status === 'PAUSED' ? (
            <Link
              href={`/sorteo/${raffle.slug}`}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/15 text-slate-300 font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Pausada · Ver Padrón
            </Link>
          ) : (
            <>
              <Link
                href={`/rifa/${raffle.slug}`}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm transition-all shadow-md shadow-[#FF5A1F]/20"
              >
                Participar
                <ArrowRight className="w-4 h-4" />
              </Link>
              <RaffleReminderButton
                raffleSlug={raffle.slug}
                raffleTitle={raffle.title}
                drawDate={raffle.drawDate}
                variant="compact"
              />
            </>
          )}
        </div>
      </div>
    </article>
  );
}
