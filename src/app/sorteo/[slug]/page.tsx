import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { DrawStageClient } from '@/components/DrawStageClient';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { getPublicRosterForRaffle, getRaffleBySlug } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const raffle = await getRaffleBySlug(slug);
  if (!raffle) {
    return {
      title: 'Sorteo no encontrado',
      robots: { index: false, follow: false },
    };
  }
  const { siteUrl } = getLegalConfig();
  const isDrawn = raffle.status === 'DRAWN' && raffle.winnerNumber;
  const title = isDrawn
    ? `Ganador #${raffle.winnerNumber} — ${raffle.title}`
    : `Padrón Auditado y Sorteador — ${raffle.title}`;
  const description = isDrawn
    ? `Resultado oficial verificado de ${raffle.title}. Número ganador #${raffle.winnerNumber} auditado con Sobre Sellado (SHA-256 + drand.sh).`
    : `Consulta el padrón público congelado y el sorteo auditable Provably Fair de ${raffle.title} en nicodograu.cl.`;
  const ogImage =
    raffle.prizeImageUrl && !raffle.prizeImageUrl.includes('/logo-nicodograu')
      ? raffle.prizeImageUrl.startsWith('http')
        ? raffle.prizeImageUrl
        : `${siteUrl}${raffle.prizeImageUrl}`
      : `${siteUrl}/images/og/og-nicodograu.jpg`;

  return {
    title,
    description,
    alternates: {
      canonical: `/sorteo/${raffle.slug}`,
    },
    openGraph: {
      type: 'website',
      locale: 'es_CL',
      url: `${siteUrl}/sorteo/${raffle.slug}`,
      siteName: 'nicodograu.cl',
      title: `${title} | nicodograu.cl`,
      description,
      images: [{ url: ogImage, alt: raffle.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | nicodograu.cl`,
      description,
      images: [ogImage],
    },
  };
}

export default async function DrawStagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const raffle = await getRaffleBySlug(slug);
  if (!raffle) notFound();

  const { roster, rosterHash } = await getPublicRosterForRaffle(raffle.id);
  const session = await getSessionPayload();

  const { siteUrl } = getLegalConfig();
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: siteUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: raffle.title,
        item: `${siteUrl}/rifa/${raffle.slug}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Padrón y Sorteo',
        item: `${siteUrl}/sorteo/${raffle.slug}`,
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Link
        href={`/rifa/${raffle.slug}`}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a {raffle.title}
      </Link>

      <DrawStageClient
        initialRaffle={raffle}
        initialRoster={roster}
        initialRosterHash={rosterHash}
        isAdmin={isAdminRole(session?.role)}
      />
    </div>
  );
}
