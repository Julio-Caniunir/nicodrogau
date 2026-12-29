import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  Search,
  ShieldCheck,
  Trophy,
  Upload,
} from 'lucide-react';
import { Countdown } from '@/components/Countdown';
import { NewsletterSignupCard } from '@/components/NewsletterSignupCard';
import { PrizeGallery } from '@/components/PrizeGallery';
import { RaffleCard } from '@/components/RaffleCard';
import { RaffleReminderButton } from '@/components/RaffleReminderButton';
import { SocialWheels } from '@/components/SocialWheels';
import { listRaffles } from '@/lib/db';
import { formatCLP, formatDateCL, getDrawMethodLabel } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const raffles = await listRaffles(false);
  const activeRaffles = raffles.filter((r) => r.status === 'ACTIVE');
  const featured =
    activeRaffles.find((r) => r.isFeatured) || activeRaffles[0] || null;

  const activeOthers = activeRaffles.filter((r) => r.id !== featured?.id);
  const closedRaffles = raffles.filter((r) => r.status === 'CLOSED');
  const drawnRaffles = raffles.filter((r) => r.status === 'DRAWN');

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '¿Cómo garantizan que el sorteo no se manipula?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Antes de sortear, el padrón oficial de participantes confirmados es público y se sella con una huella SHA-256. El sistema utiliza Sobre Sellado (Provably Fair) mezclando un código secreto previo con un pulso público externo (drand.sh). Cada rifa solo puede sortearse una vez.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Qué pasa si transfiero y aún dice "Por Confirmar"?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Una vez subes tu comprobante, tus números quedan protegidos y nadie más puede tomarlos mientras el equipo valida la cartola bancaria.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Cuánto tiempo tengo para transferir después de reservar?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Cada rifa indica su plazo de reserva (por defecto 15 minutos). Si vence el reloj sin subir comprobante, los números se liberan automáticamente.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Cómo reviso mis números después?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'En Mis Stickers con tu cuenta iniciada o en el Verificador Público (/verificar) ingresando tu código de orden, correo, RUT o número.',
        },
      },
    ],
  };

  return (
    <div className="relative overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {/* Resplandor calido LED naranja/rojo estilo estudio */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full bg-[#FF5A1F]/12 blur-[150px]"
      />

      {/* HERO PRINCIPAL DE MARCA NICO DOGRAU */}
      <section className="relative border-b border-white/10 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
        >
          <img
            src="/images/garage/hero-front.webp"
            alt=""
            className="w-full h-full object-cover object-center scale-105 blur-[2px]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06070A]/80 via-[#06070A]/90 to-[#06070A]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Columna Izquierda: Propuesta de Valor + CTAs */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/40 text-[#FF8A5C] text-xs font-bold uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5" />
                  Comunidad Oficial Do Grau
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Padrón Público SHA-256
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.06]">
                Stickers Digitales Oficiales y{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF5A1F] to-[#FF9A62]">
                  Sorteos Verificables
                </span>
                .
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Participa adquiriendo tu Sticker Digital con número único reservado al instante.
                Transfiere directo a cuenta bancaria oficial y audita el sorteo en vivo sin trucos.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href={featured ? `/rifa/${featured.slug}` : '#sorteos'}
                  className="min-h-[50px] px-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm sm:text-base studio-glow transition-all"
                >
                  {featured ? 'Participar Ahora' : 'Ver Sorteos Activos'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/verificar"
                  className="min-h-[50px] px-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-semibold text-sm transition-colors"
                >
                  <Search className="w-4 h-4 text-[#FF7A45]" />
                  Verificar mis Tickets
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-2.5 pt-2">
                <div className="rounded-xl bg-white/[0.03] border border-white/10 px-2.5 sm:px-3 py-2 sm:py-2.5">
                  <p className="font-mono-num text-xs sm:text-sm font-bold text-white">3 Bancos</p>
                  <p className="text-[10px] sm:text-[11px] leading-tight text-slate-400 mt-0.5">
                    Transferencia
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/10 px-2.5 sm:px-3 py-2 sm:py-2.5">
                  <p className="font-mono-num text-xs sm:text-sm font-bold text-white">Online</p>
                  <p className="text-[10px] sm:text-[11px] leading-tight text-slate-400 mt-0.5">
                    Reserva al instante
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/10 px-2.5 sm:px-3 py-2 sm:py-2.5">
                  <p className="font-mono-num text-xs sm:text-sm font-bold text-emerald-300">
                    Auditable
                  </p>
                  <p className="text-[10px] sm:text-[11px] leading-tight text-slate-400 mt-0.5">
                    Sobre sellado
                  </p>
                </div>
              </div>
            </div>

            {/* Columna Derecha: Collage Visual Real (imgs/) */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-3">
              <div className="col-span-2 relative aspect-[16/9] rounded-2xl overflow-hidden border border-white/15 bg-[#0A0D13] shadow-2xl">
                <img
                  src="/images/garage/hero-front.webp"
                  alt="Nico Dograu sobre KTM Duke en estudio iluminado"
                  className="w-full h-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs">
                  <span className="font-display font-bold text-white tracking-tight">
                    EDICIÓN OFICIAL DO GRAU
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FF5A1F]/90 text-white font-bold text-[10px] uppercase tracking-wider">
                    nicodograu.cl
                  </span>
                </div>
              </div>

              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 bg-[#0A0D13]">
                <img
                  src="/images/garage/studio-side-2.webp"
                  alt="Nico Dograu junto a su motocicleta en sesión estudio"
                  className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 bg-[#0A0D13]">
                <img
                  src="/images/garage/wheelie-road-1.webp"
                  alt="Nico Dograu haciendo wheelie en ruta al atardecer"
                  className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SORTEO DESTACADO */}
      <section id="sorteo-destacado" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        {featured ? (
          <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0A0D13] shadow-2xl">
            {/* Imagen cinematografica de estudio */}
            <div className="relative lg:grid lg:grid-cols-12 items-stretch min-h-[540px]">
              {/* Columna Visual (Galería interactiva del sorteo destacado) */}
              <div className="relative lg:col-span-6 bg-[#07090E] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col">
                <PrizeGallery
                  mainImage={featured.prizeImageUrl || '/images/garage/hero-front.webp'}
                  title={featured.title}
                  gallery={featured.galleryImages || []}
                  variant="featured"
                  priceBadge={`${formatCLP(featured.ticketPrice)} / ticket`}
                />
              </div>

              {/* Columna Conversion */}
              <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-6 bg-[#0A0D13]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/40 text-[#FF8A5C] text-xs font-bold uppercase tracking-wider">
                    <Flame className="w-3.5 h-3.5" />
                    Sorteo Oficial Do Grau
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Padrón Verificable
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-[1.1]">
                    {featured.title}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-300">
                    {featured.subtitle}
                  </p>
                </div>

                {/* Progreso Dual */}
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="text-slate-300 font-medium">Emisión de números</span>
                    <span className="font-mono-num font-bold text-white">
                      {featured.confirmedCount + featured.reservedCount} / {featured.totalTickets}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-white/10 overflow-hidden flex">
                    <div
                      className="bg-emerald-500 transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((featured.confirmedCount / featured.totalTickets) * 100))}%`,
                      }}
                    />
                    <div
                      className="bg-[#FF5A1F] transition-all"
                      style={{
                        width: `${Math.min(100, Math.round((featured.reservedCount / featured.totalTickets) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 text-emerald-300">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        {featured.confirmedCount} Confirmados
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#FF8A5C]">
                        <span className="w-2 h-2 rounded-full bg-[#FF5A1F]" />
                        {featured.reservedCount} Por confirmar
                      </span>
                    </div>
                    <span className="font-mono-num text-slate-200 font-semibold">
                      {featured.availableCount} libres
                    </span>
                  </div>
                </div>

                {/* Countdown compacto integrado */}
                <div className="rounded-2xl bg-[#07090E] border border-white/10 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#FF5A1F]" />
                      Fecha estimada de sorteo
                    </span>
                    <span className="text-slate-200 font-medium">
                      {formatDateCL(featured.drawDate)}
                    </span>
                  </div>
                  <Countdown targetIso={featured.drawDate} />
                  {featured.status !== 'DRAWN' && (
                    <RaffleReminderButton
                      raffleSlug={featured.slug}
                      raffleTitle={featured.title}
                      drawDate={featured.drawDate}
                    />
                  )}
                  <p className="text-[11px] text-slate-400 pt-0.5">
                    Método: <span className="text-slate-200">{getDrawMethodLabel(featured.drawMethod)}</span>
                  </p>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Link
                    href={`/rifa/${featured.slug}`}
                    className="flex-1 min-h-[52px] px-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-base studio-glow transition-all"
                  >
                    Elegir mis Números
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    href={`/sorteo/${featured.slug}`}
                    className="min-h-[52px] px-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-semibold text-sm transition-colors"
                  >
                    <Lock className="w-4 h-4 text-[#FF5A1F]" />
                    Padrón / Sorteador
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#0D1118] border border-white/10 p-10 text-center space-y-3">
            <h2 className="font-display text-2xl font-bold text-white">Próximo Sorteo</h2>
            <p className="text-slate-400">
              Pronto publicaremos nuevos sorteos activos. Revisa tus tickets en el verificador.
            </p>
            <Link
              href="/verificar"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF5A1F] text-white font-bold text-sm"
            >
              <Search className="w-4 h-4" />
              Verificar mis Tickets
            </Link>
          </div>
        )}
      </section>

      {/* VITRINA MULTI-RIFA EN PARALELO */}
      <section id="sorteos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Sorteos Activos en Paralelo
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Cada rifa es independiente, con sus propios números, packs promocionales y fecha de sorteo.
            </p>
          </div>
          <Link
            href="/verificar"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#FF7A45] hover:text-orange-300"
          >
            <Search className="w-4 h-4" />
            Buscar un ticket o pedido
          </Link>
        </div>

        {featured || activeOthers.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured && <RaffleCard raffle={featured} />}
            {activeOthers.map((r) => (
              <RaffleCard key={r.id} raffle={r} />
            ))}
          </div>
        ) : null}

        {closedRaffles.length > 0 && (
          <div className="pt-8 space-y-4">
            <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              Ventas Cerradas · Por Sortear
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {closedRaffles.map((r) => (
                <RaffleCard key={r.id} raffle={r} />
              ))}
            </div>
          </div>
        )}

        {drawnRaffles.length > 0 && (
          <div className="pt-8 space-y-4">
            <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#FF5A1F]" />
              Historial de Sorteos Finalizados
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {drawnRaffles.map((r) => (
                <RaffleCard key={r.id} raffle={r} />
              ))}
            </div>
          </div>
        )}

        <div className="pt-4">
          <NewsletterSignupCard />
        </div>
      </section>

      {/* REDES SOCIALES OFICIALES (RUEDITAS DE MOTO) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="relative overflow-hidden rounded-3xl bg-[#0D1118] border border-white/10 p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 garage-grid-bg">
          <div className="text-center lg:text-left max-w-xl space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/35 text-[#FF8A5C] text-[11px] font-bold uppercase tracking-wider">
              Comunidad Oficial Do Grau
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              Síguenos en redes para que no te pierdas ninguna actualización
            </h2>
            <p className="text-sm text-slate-400">
              Avances de cada premio, transmisiones en vivo, fechas de sorteo y ganadores oficiales en Instagram, Facebook y TikTok.
            </p>
          </div>
          <SocialWheels size={64} showHandles className="gap-5 sm:gap-7 shrink-0" />
        </div>
      </section>

      {/* BLOQUE EDITORIAL 1: SESION EN ESTUDIO (IMAGEN GRANDE 7/5) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-3xl bg-[#0D1118] border border-white/10 overflow-hidden grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[360px] overflow-hidden bg-[#07090E]">
            <img
              src="/images/garage/studio-side-1.webp"
              alt="KTM Duke perfil completo en sesión oficial Do Grau"
              className="w-full h-full object-cover object-center hover:scale-[1.03] transition-transform duration-700"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0D1118] to-transparent"
            />
          </div>
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-4">
            <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF5A1F]/15 border border-[#FF5A1F]/35 text-[#FF8A5C] text-[11px] font-bold uppercase tracking-wider">
              Sesión Oficial · Garage Studio
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Máquinas reales, entrega documentada en Chile.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Nada de imágenes genéricas ni renders: cada campaña se produce con material real en
              estudio y ruta. Al adquirir tu Sticker Digital obtienes un número nominativo único
              respaldado en el padrón público.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href={featured ? `/rifa/${featured.slug}` : '#sorteos'}
                className="min-h-[46px] px-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm studio-glow transition-all"
              >
                Elegir mis Números
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/bases"
                className="text-xs font-semibold text-slate-300 hover:text-white underline"
              >
                Ver Bases Legales
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA EL PAGO POR TRANSFERENCIA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-3xl bg-[#0D1118] border border-white/10 p-6 sm:p-10 garage-grid-bg">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Participa en 3 pasos por Transferencia Bancaria
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Tus números quedan apartados al instante para evitar que alguien más los tome mientras transfieres.
            </p>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#080A10]/90 border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/40 flex items-center justify-center text-[#FF7A45] font-mono-num font-bold text-sm">
                  01
                </span>
                <Search className="w-4 h-4 text-slate-500" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">Reserva tus números</h3>
              <p className="text-sm text-slate-400">
                Elige un pack promocional aleatorio o selecciona tus números exactos en la grilla. Se bloquean automáticamente a tu nombre.
              </p>
            </div>

            <div className="rounded-2xl bg-[#080A10]/90 border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/40 flex items-center justify-center text-[#FF7A45] font-mono-num font-bold text-sm">
                  02
                </span>
                <Upload className="w-4 h-4 text-slate-500" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Transfiere y sube comprobante
              </h3>
              <p className="text-sm text-slate-400">
                Copia los datos bancarios en un clic, realiza la transferencia y adjunta tu comprobante antes que venza la reserva. Tus números pasan a{' '}
                <span className="text-[#FF8A5C] font-medium">Por Confirmar</span>.
              </p>
            </div>

            <div className="rounded-2xl bg-[#080A10]/90 border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 font-mono-num font-bold text-sm">
                  03
                </span>
                <BadgeCheck className="w-4 h-4 text-emerald-500/70" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Confirmación y Padrón Oficial
              </h3>
              <p className="text-sm text-slate-400">
                Validamos tu transferencia en el panel y tus tickets pasan a{' '}
                <span className="text-emerald-300 font-medium">Confirmado</span>, apareciendo en tu portal y en el padrón auditable del sorteo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BLOQUE EDITORIAL 2: RUTA CON CORDILLERA (ALTERNADO 5/7) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-3xl bg-[#0D1118] border border-white/10 overflow-hidden grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-4 order-2 lg:order-1">
            <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-slate-200 text-[11px] font-bold uppercase tracking-wider">
              Street Stunt · Cordillera de los Andes
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Cultura Do Grau directo desde la calle.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Transferencia rápida a BancoEstado, BCI / MACHBANK o Banco Santander. En cuanto
              validamos tu comprobante, tu ticket queda inmortalizado en el padrón verificable del
              sorteo.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/verificar"
                className="min-h-[44px] px-5 inline-flex items-center gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-semibold text-sm transition-colors"
              >
                <Search className="w-4 h-4 text-[#FF7A45]" />
                Consultar Padrón Público
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[360px] overflow-hidden bg-[#07090E] order-1 lg:order-2">
            <img
              src="/images/garage/wheelie-road-2.webp"
              alt="Wheelie Nico Dograu con la cordillera de fondo"
              className="w-full h-full object-cover object-center hover:scale-[1.03] transition-transform duration-700"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0D1118] to-transparent"
            />
          </div>
        </div>
      </section>

      {/* BANNER PANORAMICO RUTA ATARDECER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="relative rounded-3xl overflow-hidden border border-white/15 min-h-[300px] sm:min-h-[380px] flex items-end">
          <img
            src="/images/garage/wheelie-road-1.webp"
            alt="Nico Dograu ejecutando wheelie al atardecer en carretera"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#06070A]/95 via-[#06070A]/80 to-[#06070A]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#06070A]/95 via-[#06070A]/45 to-transparent"
          />
          <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A45]">
              nicodograu.cl · Sorteos Oficiales
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              Asegura tu número antes de que se agote el padrón.
            </h2>
            <p className="text-sm text-slate-300">
              Cada sorteo tiene cupos limitados y cierre auditable mediante hash criptográfico
              público.
            </p>
            <div className="pt-1">
              <Link
                href={featured ? `/rifa/${featured.slug}` : '#sorteos'}
                className="min-h-[48px] px-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-sm studio-glow transition-all"
              >
                {featured ? 'Ir al Sorteo Destacado' : 'Ver Campañas Activas'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BANNER CINEMATOGRAFICO TRANSPARENCIA + FAQ */}
      <section
        id="transparencia"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-2 gap-8"
      >
        <div className="relative rounded-3xl overflow-hidden border border-white/15 p-6 sm:p-8 flex flex-col justify-between min-h-[340px]">
          <img
            src="/images/garage/wheelie-sunset.webp"
            alt="Nico Dograu wheelie al atardecer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#06070A]/95 via-[#06070A]/90 to-[#06070A]/80"
          />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Transparencia Anti-Manipulación
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              ¿Cómo garantizamos que el sorteo no se manipula?
            </h2>
            <ul className="space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Lista congelada con sello digital:</strong> antes de sortear, el padrón oficial de participantes confirmados es público y se sella con una huella SHA-256.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Sobre Sellado + Semilla Externa:</strong> el sistema compromete su código secreto previo y lo mezcla con un pulso público externo (drand.sh) al sortear.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Ejecución única irreversible:</strong> cada rifa solo puede sortearse una vez y cualquier persona puede verificar el cálculo en su propio navegador.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-3xl bg-[#0D1118] border border-white/10 p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold text-white">Preguntas Frecuentes</h2>
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-semibold text-white">
                ¿Qué pasa si transfiero y aún dice &quot;Por Confirmar&quot;?
              </h3>
              <p className="mt-1 text-slate-400">
                Una vez subes tu comprobante, tus números quedan protegidos y nadie más puede tomarlos mientras el equipo valida la cartola bancaria.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white">
                ¿Cuánto tiempo tengo para transferir después de reservar?
              </h3>
              <p className="mt-1 text-slate-400">
                Cada rifa indica su plazo (por defecto 15 minutos). Si vence el reloj sin subir comprobante, los números se liberan automáticamente.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white">
                ¿Cómo reviso mis números después?
              </h3>
              <p className="mt-1 text-slate-400">
                En{' '}
                <Link href="/mis-tickets" className="text-[#FF7A45] underline">
                  Mis Stickers
                </Link>{' '}
                con tu cuenta o en el{' '}
                <Link href="/verificar" className="text-[#FF7A45] underline">
                  Verificador Público
                </Link>{' '}
                con tu código de orden, correo o número.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
