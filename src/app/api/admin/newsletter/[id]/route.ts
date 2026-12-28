import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { deleteNewsletterSubscriberById, setNewsletterSubscriberActive } from '@/lib/db';
import { isAdminRole, isSuperAdminRole } from '@/lib/roles';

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
    const body = (await req.json()) as { isActive?: boolean };
    if (typeof body.isActive !== 'boolean') {
      return NextResponse.json({ error: 'Falta parámetro isActive.' }, { status: 400 });
    }
    await setNewsletterSubscriberActive(id, body.isActive);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo actualizar el suscriptor.';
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
        { error: 'Solo el SUPERADMIN puede eliminar registros de la lista.' },
        { status: 403 }
      );
    }
    const { id } = await context.params;
    await deleteNewsletterSubscriberById(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo eliminar el suscriptor.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
