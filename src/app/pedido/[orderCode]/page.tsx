import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { OrderCheckoutClient } from '@/components/OrderCheckoutClient';
import { maskParticipantName } from '@/lib/crypto';
import { getOrderByCode, listBankAccounts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Detalle de Pedido',
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const { orderCode } = await params;
  const order = await getOrderByCode(orderCode);
  if (!order) notFound();

  const session = await getSessionPayload();
  const isOwnerOrAdmin =
    session && (isAdminRole(session.role) || session.sub === order.userId);

  const safeOrder = isOwnerOrAdmin
    ? order
    : {
        ...order,
        receiptUrl: order.receiptUrl ? 'UPLOADED' : null,
        user: {
          ...order.user,
          name: maskParticipantName(order.user.name),
          email: '***',
          phone: '***',
          rut: null,
        },
      };

  const allBanks = await listBankAccounts();
  const activeBanks = allBanks.filter((b) => b.isActive);
  const availableBanks = order.bankAccount
    ? [
        order.bankAccount,
        ...activeBanks.filter((b) => b.id !== order.bankAccount?.id),
      ]
    : activeBanks;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
      <OrderCheckoutClient
        initialOrder={safeOrder}
        availableBanks={availableBanks}
        canViewStickers={Boolean(isOwnerOrAdmin)}
      />
    </div>
  );
}
