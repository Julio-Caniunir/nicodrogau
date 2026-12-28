import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole, isSuperAdminRole } from '@/lib/roles';
import { isVideoUrl, MAX_GALLERY_VIDEOS } from '@/lib/media';
import {
  deleteRaffleById,
  getOccupiedNumbersForRaffle,
  getRaffleById,
  updateRaffle,
} from '@/lib/db';
import type { DrawMethod, RaffleSelectionMode, RaffleStatus } from '@/types/domain';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionPayload();
  if (!session || !isAdminRole(session.role)) {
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
    if (!session || !isAdminRole(session.role)) {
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
      startsAt: string | null;
      drawDate: string;
      bankAccountId: string | null;
      drawMethod: DrawMethod;
      isFeatured: boolean;
    }>;

    if (
      Array.isArray(body.galleryImages) &&
      body.galleryImages.filter((u) => isVideoUrl(u)).length > MAX_GALLERY_VIDEOS
    ) {
      return NextResponse.json(
        { error: `Solo se permiten hasta ${MAX_GALLERY_VIDEOS} videos por rifa.` },
        { status: 400 }
      );
    }

    if (body.startsAt) {
      const startMs = new Date(body.startsAt).getTime();
      if (!Number.isFinite(startMs)) {
        return NextResponse.json({ error: 'Fecha de apertura inválida.' }, { status: 400 });
      }
      if (body.drawDate) {
        const drawMs = new Date(body.drawDate).getTime();
        if (Number.isFinite(drawMs) && startMs >= drawMs) {
          return NextResponse.json(
            { error: 'La fecha de apertura debe ser anterior a la fecha del sorteo.' },
            { status: 400 }
          );
        }
      }
    }

    const patch: typeof body = { ...body, drawMethod: 'PROVABLY_FAIR' };
    if (body.startsAt !== undefined) {
      const futureStart =
        Boolean(body.startsAt) && new Date(body.startsAt!).getTime() > Date.now();
      patch.startsAt = futureStart ? body.startsAt : null;
      if (futureStart) patch.status = 'DRAFT';
    } else if (body.status === 'ACTIVE') {
      patch.startsAt = null;
    }

    const raffle = await updateRaffle(id, patch);
    return NextResponse.json({ raffle });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo actualizar la rifa.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isSuperAdminRole(session.role)) {
      return NextResponse.json(
        { error: 'Solo el SUPERADMIN puede eliminar rifas.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const { deletedTitle } = await deleteRaffleById(id);
    return NextResponse.json({
      ok: true,
      message: `Rifa "${deletedTitle}" eliminada correctamente.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo eliminar la rifa.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
