import { NextRequest, NextResponse } from 'next/server';
import { setSessionCookie, verifyEmailVerifyToken } from '@/lib/auth';
import { markUserEmailVerified } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as { token?: string };
    const token = (body.token || '').trim();
    if (!token) {
      return NextResponse.json({ error: 'Falta token de verificación.' }, { status: 400 });
    }

    const payload = await verifyEmailVerifyToken(token);
    if (!payload) {
      return NextResponse.json(
        {
          error:
            'El enlace de confirmación venció o no es válido. Solicita uno nuevo desde Iniciar Sesión.',
        },
        { status: 400 }
      );
    }

    const user = await markUserEmailVerified(payload.userId);
    if (!user || user.email.toLowerCase() !== payload.email.toLowerCase()) {
      return NextResponse.json(
        { error: 'No se encontró la cuenta asociada a este enlace.' },
        { status: 404 }
      );
    }

    await setSessionCookie(user);
    return NextResponse.json({
      ok: true,
      user,
      message: '¡Correo confirmado! Tu cuenta ya está activa y puedes reservar tus números.',
    });
  } catch (err) {
    console.error('[verify-email] Error:', err);
    return NextResponse.json(
      { error: 'No se pudo verificar el correo. Intenta nuevamente.' },
      { status: 500 }
    );
  }
}
