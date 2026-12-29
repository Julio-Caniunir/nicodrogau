import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { getRaffleById, replaceRafflePacks } from '@/lib/db';
import { isAdminRole } from '@/lib/roles';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await getRaffleById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Rifa no encontrada.' }, { status: 404 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      packs?: Array<{
        label?: string;
        quantity?: number;
        price?: number;
        isFeatured?: boolean;
      }>;
    };

    const rawPacks = Array.isArray(body.packs) ? body.packs : [];
    if (rawPacks.length === 0) {
      return NextResponse.json(
        { error: 'Debes configurar al menos 1 pack o tramo de precio.' },
        { status: 400 }
      );
    }
    if (rawPacks.length > 12) {
      return NextResponse.json(
        { error: 'Puedes configurar hasta 12 packs por rifa.' },
        { status: 400 }
      );
    }

    const seenQty = new Set<number>();
    const cleanPacks: Array<{
      label: string;
      quantity: number;
      price: number;
      isFeatured?: boolean;
    }> = [];

    for (const p of rawPacks) {
      const qty = Math.round(Number(p.quantity));
      const price = Math.round(Number(p.price));
      if (!Number.isFinite(qty) || qty < 1 || qty > existing.totalTickets) {
        return NextResponse.json(
          { error: `La cantidad debe estar entre 1 y ${existing.totalTickets} números.` },
          { status: 400 }
        );
      }
      if (seenQty.has(qty)) {
        return NextResponse.json(
          { error: `La cantidad ${qty} está repetida. Usa un solo precio por cantidad.` },
          { status: 400 }
        );
      }
      if (!Number.isFinite(price) || price < 100) {
        return NextResponse.json(
          { error: `El precio del pack de ${qty} debe ser al menos $100 CLP.` },
          { status: 400 }
        );
      }
      seenQty.add(qty);
      cleanPacks.push({
        label: String(p.label || '').trim().slice(0, 60) || `${qty} ${qty === 1 ? 'Ticket' : 'Tickets'}`,
        quantity: qty,
        price,
        isFeatured: Boolean(p.isFeatured),
      });
    }

    const raffle = await replaceRafflePacks(id, cleanPacks);
    return NextResponse.json({
      ok: true,
      raffle,
      message: `Se guardaron ${raffle.packs.length} pack(s) de precio para "${raffle.title}".`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudieron guardar los packs.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
