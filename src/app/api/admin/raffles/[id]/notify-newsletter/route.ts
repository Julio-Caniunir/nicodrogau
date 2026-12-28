import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { getRaffleById, listActiveNewsletterSubscribers } from '@/lib/db';
import { formatDateCL } from '@/lib/format';
import { getLegalConfig } from '@/lib/legal';
import { buildNewRaffleAnnouncementEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { isAdminRole } from '@/lib/roles';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: 'Solo el administrador puede avisar a los suscritos.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const raffle = await getRaffleById(id);
    if (!raffle) {
      return NextResponse.json({ error: 'Rifa no encontrada.' }, { status: 404 });
    }
    if (raffle.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Solo puedes anunciar rifas que estén Activas.' },
        { status: 400 }
      );
    }

    const subscribers = await listActiveNewsletterSubscribers();
    if (subscribers.length === 0) {
      return NextResponse.json({
        ok: true,
        sentCount: 0,
        failedCount: 0,
        totalSubscribers: 0,
        message: 'Aún no hay personas suscritas a los avisos de nuevas rifas.',
      });
    }

    if (!isMailConfigured()) {
      return NextResponse.json(
        { error: 'El envío de correos SMTP no está configurado en el servidor.' },
        { status: 503 }
      );
    }

    const { siteUrl } = getLegalConfig();
    const drawDateLabel = formatDateCL(raffle.drawDate);
    const raffleUrl = `${siteUrl}/rifa/${raffle.slug}`;
    let sentCount = 0;
    let failedCount = 0;

    for (const sub of subscribers) {
      const unsubscribeUrl = `${siteUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(
        sub.unsubscribeToken
      )}`;
      const tpl = buildNewRaffleAnnouncementEmail({
        recipientName: sub.name,
        raffleTitle: raffle.title,
        raffleSubtitle: raffle.subtitle,
        raffleUrl,
        ticketPrice: raffle.ticketPrice,
        drawDateLabel,
        unsubscribeUrl,
      });
      const res = await sendMail({
        to: sub.email,
        subject: tpl.subject,
        html: tpl.html,
        text: tpl.text,
      });
      if (res.sent) {
        sentCount += 1;
      } else {
        failedCount += 1;
      }
    }

    return NextResponse.json({
      ok: true,
      sentCount,
      failedCount,
      totalSubscribers: subscribers.length,
      message: `Se envió el anuncio a ${sentCount} suscrito(s)${
        failedCount > 0 ? ` (${failedCount} con error)` : ''
      }.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo enviar el anuncio.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
