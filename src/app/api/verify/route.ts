import { NextRequest, NextResponse } from 'next/server';
import { verifyPublicByQuery } from '@/lib/db';
import { extractClientIp, getVerifyLimiter } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rate = getVerifyLimiter().consume(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Demasiadas consultas seguidas. Intenta en un minuto.' },
        { status: 429 }
      );
    }

    const q = req.nextUrl.searchParams.get('q') || '';
    const raffleId = req.nextUrl.searchParams.get('raffleId') || undefined;
    if (!q.trim()) {
      return NextResponse.json({ orders: [] });
    }
    const result = await verifyPublicByQuery(q, raffleId);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Error en verificador:', err);
    return NextResponse.json({ error: 'Error al consultar el verificador.' }, { status: 500 });
  }
}
