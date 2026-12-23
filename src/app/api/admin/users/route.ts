import { NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { listUsersWithStats } from '@/lib/db';

export async function GET() {
  const session = await getSessionPayload();
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
  }

  const users = await listUsersWithStats();
  return NextResponse.json({ users });
}
