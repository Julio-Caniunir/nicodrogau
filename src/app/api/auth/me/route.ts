import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload, sanitizeUser } from '@/lib/auth';
import { getUserById, getUserOrdersAndTickets } from '@/lib/db';

export async function GET(req: NextRequest) {
  const session = await getSessionPayload();
  if (!session) {
    return NextResponse.json({ user: null, orders: [] });
  }

  const user = await getUserById(session.sub);
  if (!user) {
    return NextResponse.json({ user: null, orders: [] });
  }

  const withOrders = req.nextUrl.searchParams.get('withOrders') === '1';
  const orders = withOrders ? await getUserOrdersAndTickets(user.id) : [];

  return NextResponse.json({
    user: sanitizeUser(user),
    orders,
  });
}
