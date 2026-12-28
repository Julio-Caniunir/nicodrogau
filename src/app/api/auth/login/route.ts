import { NextRequest, NextResponse } from 'next/server';
import {
  checkLoginRateLimit,
  clearLoginFailures,
  recordFailedLogin,
  sanitizeUser,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth';
import { getUserByEmail } from '@/lib/db';
import { extractClientIp } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Demasiados intentos fallidos. Intenta nuevamente en ${Math.ceil(rate.retryAfterSec / 60)} minutos.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase() || '';
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Ingresa tu correo y contraseña.' },
        { status: 400 }
      );
    }

    const user = await getUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      recordFailedLogin(ip);
      return NextResponse.json(
        { error: 'Credenciales inválidas.' },
        { status: 401 }
      );
    }

    clearLoginFailures(ip);
    const safeUser = sanitizeUser(user);
    await setSessionCookie(safeUser);
    return NextResponse.json({ user: safeUser });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Error interno al iniciar sesión.' }, { status: 500 });
  }
}
