import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { deleteUserById, getUserById, updateUserPassword, updateUserRole } from '@/lib/db';
import { isSuperAdminRole } from '@/lib/roles';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isSuperAdminRole(session.role)) {
      return NextResponse.json(
        { error: 'Solo el SUPERADMIN puede editar roles o claves de usuarios.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = (await req.json()) as {
      role?: 'USER' | 'ADMIN';
      password?: string;
    };

    if (body.role !== undefined) {
      if (id === session.sub) {
        return NextResponse.json(
          { error: 'No puedes degradar tu propio rol de SUPERADMIN.' },
          { status: 400 }
        );
      }
      if (body.role !== 'USER' && body.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Rol inválido.' }, { status: 400 });
      }
      await updateUserRole(id, body.role);
    }

    if (body.password !== undefined) {
      if (body.password.length < 6) {
        return NextResponse.json(
          { error: 'La nueva contraseña debe tener al menos 6 caracteres.' },
          { status: 400 }
        );
      }
      await updateUserPassword(id, body.password);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo actualizar el usuario.';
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
        { error: 'Solo el SUPERADMIN puede eliminar usuarios.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    if (id === session.sub) {
      return NextResponse.json(
        { error: 'No puedes eliminar tu propia cuenta.' },
        { status: 400 }
      );
    }

    const target = await getUserById(id);
    if (!target) {
      return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
    }
    if (target.role === 'SUPERADMIN') {
      return NextResponse.json(
        { error: 'No se puede eliminar una cuenta SUPERADMIN.' },
        { status: 403 }
      );
    }

    const { deletedEmail } = await deleteUserById(id);
    return NextResponse.json({
      ok: true,
      message: `Usuario ${deletedEmail} eliminado correctamente.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo eliminar el usuario.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
