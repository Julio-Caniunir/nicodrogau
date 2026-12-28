import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { maskParticipantName } from '@/lib/crypto';
import { getOrderByCode } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const { orderCode } = await context.params;
    const order = await getOrderByCode(orderCode);
    if (!order) {
      return NextResponse.json({ error: 'Pedido no encontrado.' }, { status: 404 });
    }

    const session = await getSessionPayload();
    const isOwnerOrAdmin =
      session && (isAdminRole(session.role) || session.sub === order.userId);

    if (isOwnerOrAdmin) {
      return NextResponse.json({ order });
    }

    // Vista publica minima para el checkout recien generado: oculta comprobante y datos sensibles completos
    return NextResponse.json({
      order: {
        ...order,
        receiptUrl: order.receiptUrl ? 'UPLOADED' : null,
        user: {
          ...order.user,
          name: maskParticipantName(order.user.name),
          email: '***',
          phone: '***',
          rut: null,
        },
      },
    });
  } catch (err) {
    console.error('Error cargando pedido:', err);
    return NextResponse.json({ error: 'Error interno al consultar pedido.' }, { status: 500 });
  }
}
