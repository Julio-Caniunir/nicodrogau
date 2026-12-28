import { NextRequest, NextResponse } from 'next/server';
import { signEmailVerifyToken } from '@/lib/auth';
import { getUserByEmail } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';
import { buildEmailVerificationEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { createRateLimiter, extractClientIp } from '@/lib/rate-limit';

const resendLimiter = createRateLimiter({ maxRequests: 5, windowMs: 15 * 60 * 1000 });

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rl = resendLimiter.consume(`verify-resend:${ip}`);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Demasiados reenvíos seguidos. Espera unos minutos e intenta nuevamente.' },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as { email?: string };
    const email = (body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Ingresa un correo válido.' }, { status: 400 });
    }

    const genericOk = {
      ok: true,
      message:
        'Si el correo tiene una cuenta pendiente de activación, enviamos un nuevo enlace. Revisa también Spam o Correo no deseado.',
    };

    const user = await getUserByEmail(email);
    if (!user || user.emailVerifiedAt || !isMailConfigured()) {
      return NextResponse.json(genericOk);
    }

    const { siteUrl } = getLegalConfig();
    const token = await signEmailVerifyToken({ id: user.id, email: user.email });
    const verifyUrl = `${siteUrl}/verificar-correo?token=${encodeURIComponent(token)}`;
    const tpl = buildEmailVerificationEmail({ recipientName: user.name, verifyUrl });
    await sendMail({
      to: user.email,
      subject: tpl.subject,
      html: tpl.html,
      text: tpl.text,
    });

    return NextResponse.json(genericOk);
  } catch (err) {
    console.error('[resend-verification] Error:', err);
    return NextResponse.json(
      { error: 'No se pudo reenviar el correo en este momento.' },
      { status: 500 }
    );
  }
}
