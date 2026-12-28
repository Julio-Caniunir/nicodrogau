import { NextRequest, NextResponse } from 'next/server';
import { signPasswordResetToken } from '@/lib/auth';
import { getUserByEmail } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';
import { buildPasswordResetEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { createRateLimiter, extractClientIp } from '@/lib/rate-limit';

const forgotLimiter = createRateLimiter({ maxRequests: 5, windowMs: 15 * 60 * 1000 });

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rate = forgotLimiter.consume(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Demasiadas solicitudes seguidas. Espera unos minutos e intenta de nuevo.' },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { email?: string };
    const email = (body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Ingresa un correo electrónico válido.' }, { status: 400 });
    }

    const genericOk = {
      ok: true,
      message:
        'Si el correo está registrado, enviamos un enlace para restablecer tu contraseña (válido por 1 hora). Revisa también tu carpeta de Spam.',
    };

    const user = await getUserByEmail(email);
    if (!user || !isMailConfigured()) {
      return NextResponse.json(genericOk);
    }

    const { siteUrl } = getLegalConfig();
    const token = await signPasswordResetToken(user);
    const resetUrl = `${siteUrl}/recuperar?token=${encodeURIComponent(token)}`;
    const tpl = buildPasswordResetEmail({ recipientName: user.name, resetUrl });
    await sendMail({
      to: user.email,
      subject: tpl.subject,
      html: tpl.html,
      text: tpl.text,
    });

    return NextResponse.json(genericOk);
  } catch (err) {
    console.error('Error en forgot-password:', err);
    return NextResponse.json(
      { error: 'No se pudo procesar la solicitud. Intenta en unos minutos.' },
      { status: 500 }
    );
  }
}
