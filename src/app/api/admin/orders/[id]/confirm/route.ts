import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { confirmOrderByAdmin } from '@/lib/db';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const { id } = await context.params;
    let adminNote: string | undefined;
    try {
      const body = (await req.json()) as { adminNote?: string };
      adminNote = body.adminNote;
    } catch {
      adminNote = undefined;
    }

    const order = await confirmOrderByAdmin(id, session.sub, adminNote);
    return NextResponse.json({ order });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo confirmar el pedido.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
