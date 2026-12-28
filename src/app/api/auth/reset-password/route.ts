import { NextRequest, NextResponse } from 'next/server';
import { verifyPasswordResetToken } from '@/lib/auth';
import { getUserById, updateUserPassword } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { token?: string; password?: string };
    const token = (body.token || '').trim();
    const password = body.password || '';

    if (!token) {
      return NextResponse.json({ error: 'Enlace inválido o incompleto.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'La nueva contraseña debe tener al menos 6 caracteres.' },
        { status: 400 }
      );
    }

    const payload = await verifyPasswordResetToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'El enlace expiró o no es válido. Solicita uno nuevo.' },
        { status: 400 }
      );
    }

    const user = await getUserById(payload.userId);
    if (!user || user.email.toLowerCase() !== payload.email.toLowerCase()) {
      return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
    }

    // Valida un solo uso: si la contraseña ya se cambió, el fingerprint cambia y el enlace queda inválido
    if (user.passwordHash.slice(0, 12) !== payload.fp) {
      return NextResponse.json(
        { error: 'Este enlace ya fue utilizado. Solicita uno nuevo si lo necesitas.' },
        { status: 400 }
      );
    }

    await updateUserPassword(user.id, password);

    return NextResponse.json({
      ok: true,
      message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.',
    });
  } catch (err) {
    console.error('Error en reset-password:', err);
    return NextResponse.json(
      { error: 'No se pudo actualizar la contraseña.' },
      { status: 500 }
    );
  }
}
