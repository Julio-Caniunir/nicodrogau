import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { createRaffle, listRaffles } from '@/lib/db';
import type { DrawMethod, RaffleSelectionMode, RaffleStatus } from '@/types/domain';

export async function GET(req: NextRequest) {
  try {
    const includeAll = req.nextUrl.searchParams.get('all') === '1';
    if (includeAll) {
      const session = await getSessionPayload();
      if (!session || session.role !== 'ADMIN') {
        return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
      }
      const raffles = await listRaffles(true);
      return NextResponse.json({ raffles });
    }
    const raffles = await listRaffles(false);
    return NextResponse.json({ raffles });
  } catch (err) {
    console.error('Error listando rifas:', err);
    return NextResponse.json({ error: 'Error al cargar las rifas.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionPayload();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Solo administradores pueden crear rifas.' }, { status: 403 });
    }

    const body = (await req.json()) as {
      title?: string;
      subtitle?: string;
      description?: string;
      prizeImageUrl?: string;
      galleryImages?: string[];
      ticketPrice?: number;
      totalTickets?: number;
      selectionMode?: RaffleSelectionMode;
      reservationMinutes?: number;
      status?: RaffleStatus;
      drawDate?: string;
      bankAccountId?: string | null;
      drawMethod?: DrawMethod;
      isFeatured?: boolean;
      packs?: Array<{ label: string; quantity: number; price: number; isFeatured?: boolean }>;
    };

    if (!body.title || !body.ticketPrice || !body.totalTickets || !body.drawDate) {
      return NextResponse.json(
        { error: 'Completa título, precio, total de tickets y fecha de sorteo.' },
        { status: 400 }
      );
    }

    const packs =
      body.packs && body.packs.length > 0
        ? body.packs
        : [
            { label: '1 Ticket', quantity: 1, price: Number(body.ticketPrice), isFeatured: false },
            {
              label: 'Pack 5 Tickets',
              quantity: 5,
              price: Math.round(Number(body.ticketPrice) * 4.5),
              isFeatured: true,
            },
          ];

    const raffle = await createRaffle({
      title: body.title,
      subtitle: body.subtitle || `Rifa oficial · ${body.totalTickets} números disponibles`,
      description: body.description || 'Participa con transferencia bancaria y verificación en línea.',
      prizeImageUrl: body.prizeImageUrl || '/images/garage/studio-side-1.webp',
      galleryImages: body.galleryImages || [],
      ticketPrice: Number(body.ticketPrice),
      totalTickets: Math.min(10000, Math.max(10, Number(body.totalTickets))),
      selectionMode: body.selectionMode || 'BOTH',
      reservationMinutes: Number(body.reservationMinutes || 30),
      status: body.status || 'ACTIVE',
      drawDate: body.drawDate,
      bankAccountId: body.bankAccountId || null,
      drawMethod: body.drawMethod || 'PROVABLY_FAIR',
      isFeatured: Boolean(body.isFeatured),
      packs,
    });

    return NextResponse.json({ raffle }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear rifa.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
