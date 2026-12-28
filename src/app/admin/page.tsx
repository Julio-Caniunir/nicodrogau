import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';
import { getSessionPayload } from '@/lib/auth';
import {
  getReminderCountsByRaffle,
  listBankAccounts,
  listOrders,
  listRaffles,
  listUsersWithStats,
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Panel Administrador',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getSessionPayload();
  if (!session || session.role !== 'ADMIN') {
    redirect('/ingresar');
  }

  const [orders, raffles, users, banks, reminderCounts] = await Promise.all([
    listOrders({ status: 'ALL' }),
    listRaffles(true),
    listUsersWithStats(),
    listBankAccounts(),
    getReminderCountsByRaffle(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <AdminDashboardClient
        initialOrders={orders}
        initialRaffles={raffles}
        initialUsers={users}
        initialBanks={banks}
        initialReminderCounts={reminderCounts}
      />
    </div>
  );
}
