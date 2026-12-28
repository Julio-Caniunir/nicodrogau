import { NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { listAllNewsletterSubscribers } from '@/lib/db';
import { isAdminRole } from '@/lib/roles';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }
    const subscribers = await listAllNewsletterSubscribers();
    return NextResponse.json({ subscribers });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error cargando suscriptores.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
