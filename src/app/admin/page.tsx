import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';
import { getSessionPayload } from '@/lib/auth';
import { listBankAccounts, listOrders, listRaffles, listUsersWithStats } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getSessionPayload();
  if (!session || session.role !== 'ADMIN') {
    redirect('/ingresar');
  }

  const [orders, raffles, users, banks] = await Promise.all([
    listOrders({ status: 'ALL' }),
    listRaffles(true),
    listUsersWithStats(),
    listBankAccounts(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <AdminDashboardClient
        initialOrders={orders}
        initialRaffles={raffles}
        initialUsers={users}
        initialBanks={banks}
      />
    </div>
  );
}
