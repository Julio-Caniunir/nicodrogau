import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { MyTicketsClient } from '@/components/MyTicketsClient';
import { getSessionPayload } from '@/lib/auth';
import { getUserOrdersAndTickets, listRaffles } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mis Stickers y Números',
  robots: { index: false, follow: false },
};

export default async function MyTicketsPage() {
  const session = await getSessionPayload();
  if (!session) {
    redirect('/ingresar');
  }

  const [orders, raffles] = await Promise.all([
    getUserOrdersAndTickets(session.sub),
    listRaffles(false),
  ]);
  const raffleOptions = raffles.map((r) => ({ id: r.id, title: r.title }));

  return (
    <MyTicketsClient
      userName={session.name}
      userEmail={session.email}
      orders={orders}
      raffles={raffleOptions}
      initialTab="NUMBERS"
    />
  );
}
