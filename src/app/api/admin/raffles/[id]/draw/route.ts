import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import {
  executeRaffleDraw,
  getRaffleById,
  listPendingRaffleReminders,
  markRaffleRemindersNotified,
} from '@/lib/db';
import { formatDateCL } from '@/lib/format';
import { getLegalConfig } from '@/lib/legal';
import { buildRaffleReminderEmail, isMailConfigured, sendMail } from '@/lib/mailer';

async function fetchDrandBeacon(): Promise<{ seed: string; source: string } | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2800);
    const res = await fetch('https://api.drand.sh/public/latest', {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { round?: number; randomness?: string };
    if (data.round && data.randomness) {
      return {
        seed: data.randomness,
        source: `drand.sh Ronda #${data.round}`,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: 'Solo el administrador puede ejecutar el sorteo.' }, { status: 403 });
    }

    const { id } = await context.params;
    const raffle = await getRaffleById(id);
    if (!raffle) {
      return NextResponse.json({ error: 'Rifa no encontrada.' }, { status: 404 });
    }

    let body: { externalSeed?: string; externalSource?: string } = {};
    try {
      body = (await req.json()) as { externalSeed?: string; externalSource?: string };
    } catch {
      body = {};
    }

    let externalSeed = body.externalSeed?.trim() || '';
    let externalSource = body.externalSource?.trim() || '';

    if (raffle.drawMethod === 'PROVABLY_FAIR' && !externalSeed) {
      const drand = await fetchDrandBeacon();
      if (drand) {
        externalSeed = drand.seed;
        externalSource = drand.source;
      } else {
        externalSeed = crypto.randomBytes(16).toString('hex');
        externalSource = 'Semilla CSPRNG del servidor (sin acceso a red drand)';
      }
    }

    const drawnRaffle = await executeRaffleDraw({
      raffleId: id,
      externalSeed,
      externalSource,
    });

    // Notificar en segundo plano a suscriptores sin bloquear la respuesta del sorteo
    let remindersSent = 0;
    if (isMailConfigured() && drawnRaffle.winnerNumber) {
      try {
        const pending = await listPendingRaffleReminders(id);
        if (pending.length > 0) {
          const { siteUrl } = getLegalConfig();
          const sentIds: string[] = [];
          for (const sub of pending) {
            const tpl = buildRaffleReminderEmail({
              kind: 'drawn',
              raffleTitle: drawnRaffle.title,
              raffleUrl: `${siteUrl}/sorteo/${drawnRaffle.slug}`,
              drawDateLabel: formatDateCL(drawnRaffle.drawDate),
              winnerNumber: drawnRaffle.winnerNumber,
              recipientName: sub.name,
            });
            const res = await sendMail({
              to: sub.email,
              subject: tpl.subject,
              html: tpl.html,
              text: tpl.text,
            });
            if (res.sent) sentIds.push(sub.id);
          }
          if (sentIds.length > 0) {
            await markRaffleRemindersNotified(sentIds);
            remindersSent = sentIds.length;
          }
        }
      } catch (mailErr) {
        console.error('[draw] Error enviando recordatorios:', mailErr);
      }
    }

    return NextResponse.json({ raffle: drawnRaffle, remindersSent });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo ejecutar el sorteo.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
