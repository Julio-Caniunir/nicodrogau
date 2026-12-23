import { NextRequest, NextResponse } from 'next/server';
import { setSessionCookie } from '@/lib/auth';
import { createUser } from '@/lib/db';
import { extractClientIp, getRegisterLimiter } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rate = getRegisterLimiter().consume(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Demasiados registros desde esta conexión. Intenta en ${Math.ceil(rate.retryAfterSec / 60)} min.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      rut?: string;
      password?: string;
      website?: string; // Honeypot anti-bot
    };

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Solicitud rechazada.' }, { status: 400 });
    }

    const name = body.name?.trim() || '';
    const email = body.email?.trim().toLowerCase() || '';
    const phone = body.phone?.trim() || '';
    const password = body.password || '';

    if (name.length < 2 || !email.includes('@') || phone.length < 6 || password.length < 6) {
      return NextResponse.json(
        { error: 'Completa nombre, correo válido, teléfono y contraseña (mín. 6 caracteres).' },
        { status: 400 }
      );
    }

    const user = await createUser({
      name,
      email,
      phone,
      rut: body.rut?.trim() || null,
      password,
    });
    await setSessionCookie(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo registrar el usuario.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
