import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { getOccupiedNumbersForRaffle, getRaffleById, updateRaffle } from '@/lib/db';
import type { DrawMethod, RaffleSelectionMode, RaffleStatus } from '@/types/domain';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionPayload();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
  }

  const { id } = await context.params;
  const raffle = await getRaffleById(id);
  if (!raffle) {
    return NextResponse.json({ error: 'Rifa no encontrada.' }, { status: 404 });
  }

  const occupied = await getOccupiedNumbersForRaffle(id, true);
  return NextResponse.json({
    raffle: {
      ...raffle,
      serverSeed: undefined,
    },
    occupied,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = (await req.json()) as Partial<{
      title: string;
      subtitle: string;
      description: string;
      prizeImageUrl: string | null;
      galleryImages: string[];
      ticketPrice: number;
      selectionMode: RaffleSelectionMode;
      reservationMinutes: number;
      status: RaffleStatus;
      drawDate: string;
      bankAccountId: string | null;
      drawMethod: DrawMethod;
      isFeatured: boolean;
    }>;

    const raffle = await updateRaffle(id, { ...body, drawMethod: 'PROVABLY_FAIR' });
    return NextResponse.json({ raffle });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo actualizar la rifa.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
