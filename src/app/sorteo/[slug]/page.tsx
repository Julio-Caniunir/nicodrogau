import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { DrawStageClient } from '@/components/DrawStageClient';
import { getSessionPayload } from '@/lib/auth';
import { getPublicRosterForRaffle, getRaffleBySlug } from '@/lib/db';

export const dynamic = 'force-dynamic';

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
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
        isAdmin={session?.role === 'ADMIN'}
      />
    </div>
  );
}
