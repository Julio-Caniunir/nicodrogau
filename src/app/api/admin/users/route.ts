import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { createManagedUser, listUsersWithStats } from '@/lib/db';
import { isAdminRole, isSuperAdminRole } from '@/lib/roles';
import type { UserRole } from '@/types/domain';

export async function GET() {
  const session = await getSessionPayload();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
  }

  const users = await listUsersWithStats();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionPayload();
    if (!session || !isSuperAdminRole(session.role)) {
      return NextResponse.json(
        { error: 'Solo el SUPERADMIN puede crear usuarios o administradores.' },
        { status: 403 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      rut?: string;
      password?: string;
      role?: UserRole;
    };

    if (!body.name?.trim() || !body.email?.trim() || !body.password || body.password.length < 6) {
      return NextResponse.json(
        { error: 'Ingresa nombre, correo válido y contraseña (mínimo 6 caracteres).' },
        { status: 400 }
      );
    }

    const role: UserRole = body.role === 'ADMIN' ? 'ADMIN' : 'USER';
    const user = await createManagedUser({
      name: body.name,
      email: body.email,
      phone: body.phone?.trim() || 'Sin teléfono',
      rut: body.rut || null,
      password: body.password,
      role,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo crear el usuario.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
