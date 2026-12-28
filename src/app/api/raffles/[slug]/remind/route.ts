import { NextRequest, NextResponse } from 'next/server';
import { addRaffleReminder, getRaffleBySlug } from '@/lib/db';
import { formatDateCL } from '@/lib/format';
import { getLegalConfig } from '@/lib/legal';
import { buildRaffleReminderEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { createRateLimiter, extractClientIp } from '@/lib/rate-limit';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

declare global {
  // eslint-disable-next-line no-var
  var __ndRemindLimiter: ReturnType<typeof createRateLimiter> | undefined;
}

function getRemindLimiter() {
  if (!globalThis.__ndRemindLimiter) {
    globalThis.__ndRemindLimiter = createRateLimiter({
      maxRequests: 10,
      windowMs: 60_000,
    });
  }
  return globalThis.__ndRemindLimiter;
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const ip = extractClientIp(req);
    const rl = getRemindLimiter().consume(`remind:${ip}`);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Demasiados intentos. Espera un minuto e inténtalo nuevamente.' },
        { status: 429 }
      );
    }

    const { slug } = await context.params;
    const raffle = await getRaffleBySlug(slug);
    if (!raffle) {
      return NextResponse.json({ error: 'Rifa no encontrada.' }, { status: 404 });
    }
    if (raffle.status === 'DRAWN') {
      return NextResponse.json(
        { error: 'Este sorteo ya finalizó. Puedes revisar el resultado oficial.' },
        { status: 400 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as { email?: string; name?: string };
    const email = String(body.email || '').trim().toLowerCase();
    const name = String(body.name || '').trim().slice(0, 120) || null;

    if (!EMAIL_RE.test(email) || email.length > 160) {
      return NextResponse.json({ error: 'Ingresa un correo electrónico válido.' }, { status: 400 });
    }

    const { alreadySubscribed } = await addRaffleReminder({
      raffleId: raffle.id,
      email,
      name,
    });

    if (alreadySubscribed) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        emailSent: false,
        message: 'Ya estabas suscrito para recibir el aviso de este sorteo.',
      });
    }

    let emailSent = false;
    if (isMailConfigured()) {
      const { siteUrl } = getLegalConfig();
      const tpl = buildRaffleReminderEmail({
        kind: 'subscribed',
        raffleTitle: raffle.title,
        raffleUrl: `${siteUrl}/sorteo/${raffle.slug}`,
        drawDateLabel: formatDateCL(raffle.drawDate),
        recipientName: name,
      });
      const res = await sendMail({
        to: email,
        subject: tpl.subject,
        html: tpl.html,
        text: tpl.text,
      });
      emailSent = res.sent;
    }

    return NextResponse.json({
      ok: true,
      alreadySubscribed: false,
      emailSent,
      message: emailSent
        ? `¡Listo! Enviamos confirmación a ${email} y te avisaremos cuando sea el sorteo.`
        : `¡Listo! Guardamos ${email} y te avisaremos cuando sea el sorteo.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo activar el recordatorio.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
