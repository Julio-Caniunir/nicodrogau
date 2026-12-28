import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { listOrders } from '@/lib/db';
import type { OrderStatus } from '@/types/domain';

export async function GET(req: NextRequest) {
  const session = await getSessionPayload();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
  }

  const status = (req.nextUrl.searchParams.get('status') || 'ALL') as OrderStatus | 'ALL';
  const raffleId = req.nextUrl.searchParams.get('raffleId') || 'ALL';
  const query = req.nextUrl.searchParams.get('q') || '';

  const orders = await listOrders({ status, raffleId, query });
  return NextResponse.json({ orders });
}
