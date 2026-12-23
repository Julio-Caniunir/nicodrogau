import { NextRequest, NextResponse } from 'next/server';
import { getOccupiedNumbersForRaffle, getPublicRosterForRaffle, getRaffleBySlug } from '@/lib/db';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const raffle = await getRaffleBySlug(slug);
    if (!raffle) {
      return NextResponse.json({ error: 'Rifa no encontrada.' }, { status: 404 });
    }

    const includeRoster = req.nextUrl.searchParams.get('roster') === '1';
    const occupied = await getOccupiedNumbersForRaffle(raffle.id, false);
    const rosterData = includeRoster ? await getPublicRosterForRaffle(raffle.id) : null;

    return NextResponse.json({
      raffle,
      occupied,
      roster: rosterData?.roster ?? null,
      currentRosterHash: rosterData?.rosterHash ?? null,
    });
  } catch (err) {
    console.error('Error cargando detalle de rifa:', err);
    return NextResponse.json({ error: 'Error interno al cargar la rifa.' }, { status: 500 });
  }
}
