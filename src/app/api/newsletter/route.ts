import { NextRequest, NextResponse } from 'next/server';
import { addNewsletterSubscriber } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';
import { buildNewsletterWelcomeEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { createRateLimiter, extractClientIp } from '@/lib/rate-limit';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

declare global {
  // eslint-disable-next-line no-var
  var __ndNewsletterLimiter: ReturnType<typeof createRateLimiter> | undefined;
}

function getNewsletterLimiter() {
  if (!globalThis.__ndNewsletterLimiter) {
    globalThis.__ndNewsletterLimiter = createRateLimiter({
      maxRequests: 8,
      windowMs: 60_000,
    });
  }
  return globalThis.__ndNewsletterLimiter;
}

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rl = getNewsletterLimiter().consume(`newsletter:${ip}`);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Demasiados intentos seguidos. Espera un minuto e intenta nuevamente.' },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as { email?: string; name?: string };
    const email = String(body.email || '').trim().toLowerCase();
    const name = String(body.name || '').trim().slice(0, 120) || null;

    if (!EMAIL_RE.test(email) || email.length > 160) {
      return NextResponse.json({ error: 'Ingresa un correo electrónico válido.' }, { status: 400 });
    }

    const { subscriber, alreadySubscribed } = await addNewsletterSubscriber({ email, name });

    if (alreadySubscribed) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        emailSent: false,
        message: 'Ya estabas suscrito. Te avisaremos apenas publiquemos una nueva rifa.',
      });
    }

    let emailSent = false;
    if (isMailConfigured()) {
      try {
        const { siteUrl } = getLegalConfig();
        const unsubscribeUrl = `${siteUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(
          subscriber.unsubscribeToken
        )}`;
        const tpl = buildNewsletterWelcomeEmail({
          recipientName: subscriber.name,
          unsubscribeUrl,
        });
        const mailRes = await sendMail({
          to: subscriber.email,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
        emailSent = mailRes.sent;
      } catch (mailErr) {
        console.error('[newsletter] Error enviando bienvenida:', mailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      alreadySubscribed: false,
      emailSent,
      message: emailSent
        ? `¡Listo! Enviamos confirmación a ${email}. Te avisaremos apenas salga una nueva rifa.`
        : `¡Listo! Guardamos ${email}. Te avisaremos apenas salga una nueva rifa.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo completar la suscripción.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
