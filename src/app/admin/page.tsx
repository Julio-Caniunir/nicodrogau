import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import {
  getNewsletterSubscriberCount,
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
  if (!session || !isAdminRole(session.role)) {
    redirect('/ingresar');
  }

  const [orders, raffles, users, banks, reminderCounts, newsletterCount] = await Promise.all([
    listOrders({ status: 'ALL' }),
    listRaffles(true),
    listUsersWithStats(),
    listBankAccounts(),
    getReminderCountsByRaffle(),
    getNewsletterSubscriberCount(),
  ]);

  return (
    <div className="max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-10 overflow-x-clip">
      <AdminDashboardClient
        initialOrders={orders}
        initialRaffles={raffles}
        initialUsers={users}
        initialBanks={banks}
        initialReminderCounts={reminderCounts}
        initialNewsletterCount={newsletterCount}
        currentUserRole={session.role}
        currentUserId={session.sub}
      />
    </div>
  );
}
