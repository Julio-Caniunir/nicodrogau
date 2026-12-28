import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import {
  getRaffleById,
  listPendingRaffleReminders,
  listPendingStartingReminders,
  markRaffleRemindersNotified,
  markRaffleRemindersStartingNotified,
} from '@/lib/db';
import { formatDateCL } from '@/lib/format';
import { getLegalConfig } from '@/lib/legal';
import { buildRaffleReminderEmail, isMailConfigured, sendMail } from '@/lib/mailer';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json(
        { error: 'Solo el administrador puede enviar avisos.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const raffle = await getRaffleById(id);
    if (!raffle) {
      return NextResponse.json({ error: 'Rifa no encontrada.' }, { status: 404 });
    }

    const kind = raffle.status === 'DRAWN' && raffle.winnerNumber ? 'drawn' : 'starting';
    const pending =
      kind === 'drawn'
        ? await listPendingRaffleReminders(id)
        : await listPendingStartingReminders(id);
    if (pending.length === 0) {
      return NextResponse.json({
        ok: true,
        sentCount: 0,
        totalPending: 0,
        message: 'No hay suscriptores pendientes para esta rifa.',
      });
    }

    if (!isMailConfigured()) {
      return NextResponse.json(
        {
          error:
            'El envío de correos aún no está configurado en .env (configura SMTP_* de cPanel o RESEND_API_KEY).',
        },
        { status: 503 }
      );
    }

    const { siteUrl } = getLegalConfig();
    const sentIds: string[] = [];
    let failedCount = 0;

    for (const sub of pending) {
      const tpl = buildRaffleReminderEmail({
        kind,
        raffleTitle: raffle.title,
        raffleUrl: `${siteUrl}/sorteo/${raffle.slug}`,
        drawDateLabel: formatDateCL(raffle.drawDate),
        winnerNumber: raffle.winnerNumber,
        recipientName: sub.name,
      });
      const result = await sendMail({
        to: sub.email,
        subject: tpl.subject,
        html: tpl.html,
        text: tpl.text,
      });
      if (result.sent) {
        sentIds.push(sub.id);
      } else {
        failedCount += 1;
      }
    }

    if (sentIds.length > 0) {
      if (kind === 'drawn') {
        await markRaffleRemindersNotified(sentIds);
      } else {
        await markRaffleRemindersStartingNotified(sentIds);
      }
    }

    return NextResponse.json({
      ok: true,
      sentCount: sentIds.length,
      failedCount,
      remainingPending: pending.length - sentIds.length,
      message: `Se enviaron ${sentIds.length} correo(s)${
        failedCount > 0 ? ` (${failedCount} con error)` : ''
      }.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudieron enviar los avisos.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
