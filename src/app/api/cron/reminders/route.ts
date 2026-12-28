import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  activateScheduledRaffles,
  listPendingStartingReminders,
  listRaffles,
  markRaffleRemindersStartingNotified,
} from '@/lib/db';
import { formatDateCL } from '@/lib/format';
import { getLegalConfig } from '@/lib/legal';
import { buildRaffleReminderEmail, isMailConfigured, sendMail } from '@/lib/mailer';

export const dynamic = 'force-dynamic';

const WINDOW_BEFORE_MS = 60 * 60 * 1000; // 60 min antes del sorteo
const WINDOW_AFTER_MS = 2 * 60 * 60 * 1000; // hasta 2 hrs después si aún no se sortea
const MAX_EMAILS_PER_RUN = 100;

function extractCronToken(req: NextRequest): string {
  const auth = req.headers.get('authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return (req.headers.get('x-cron-secret') || '').trim();
}

function isAuthorizedCron(req: NextRequest): { ok: boolean; status?: number; error?: string } {
  const expected = (process.env.CRON_SECRET || '').trim();
  if (!expected) {
    return { ok: false, status: 503, error: 'CRON_SECRET no está configurado en el servidor.' };
  }
  const provided = extractCronToken(req);
  if (!provided) {
    return { ok: false, status: 401, error: 'Falta token de autorización cron.' };
  }
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return { ok: false, status: 401, error: 'Token cron inválido.' };
  }
  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    return { ok: false, status: 401, error: 'Token cron inválido.' };
  }
  return { ok: true };
}

async function runCronReminders(req: NextRequest) {
  const authCheck = isAuthorizedCron(req);
  if (!authCheck.ok) {
    return NextResponse.json(
      { ok: false, error: authCheck.error },
      { status: authCheck.status || 401 }
    );
  }

  if (!isMailConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'SMTP / correo no configurado en el servidor.' },
      { status: 503 }
    );
  }

  try {
    const now = Date.now();
    const activatedCount = await activateScheduledRaffles();
    const raffles = await listRaffles(true);
    const eligible = raffles.filter((r) => {
      if (r.status !== 'ACTIVE' && r.status !== 'CLOSED') return false;
      const drawMs = new Date(r.drawDate).getTime();
      if (!Number.isFinite(drawMs)) return false;
      const diffMs = drawMs - now; // >0 falta tiempo, <=0 ya llegó la hora
      return diffMs <= WINDOW_BEFORE_MS && diffMs >= -WINDOW_AFTER_MS;
    });

    const { siteUrl } = getLegalConfig();
    let totalSent = 0;
    let totalFailed = 0;
    let budgetLeft = MAX_EMAILS_PER_RUN;
    const triggeredRaffles: Array<{
      slug: string;
      title: string;
      sent: number;
      failed: number;
      remaining: number;
    }> = [];

    for (const raffle of eligible) {
      if (budgetLeft <= 0) break;
      const pending = await listPendingStartingReminders(raffle.id);
      if (pending.length === 0) continue;

      const batch = pending.slice(0, budgetLeft);
      const sentIds: string[] = [];
      let failed = 0;

      for (const sub of batch) {
        const tpl = buildRaffleReminderEmail({
          kind: 'starting',
          raffleTitle: raffle.title,
          raffleUrl: `${siteUrl}/sorteo/${raffle.slug}`,
          drawDateLabel: formatDateCL(raffle.drawDate),
          recipientName: sub.name,
        });
        const res = await sendMail({
          to: sub.email,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
        if (res.sent) {
          sentIds.push(sub.id);
        } else {
          failed += 1;
        }
      }

      if (sentIds.length > 0) {
        await markRaffleRemindersStartingNotified(sentIds);
      }

      totalSent += sentIds.length;
      totalFailed += failed;
      budgetLeft -= batch.length;
      triggeredRaffles.push({
        slug: raffle.slug,
        title: raffle.title,
        sent: sentIds.length,
        failed,
        remaining: pending.length - sentIds.length,
      });
    }

    return NextResponse.json({
      ok: true,
      windowMinutesBefore: 60,
      windowMinutesAfter: 120,
      checkedRaffles: raffles.length,
      eligibleRaffles: eligible.length,
      activatedRaffles: activatedCount,
      triggeredRaffles,
      sentCount: totalSent,
      failedCount: totalFailed,
      executedAt: new Date(now).toISOString(),
    });
  } catch (err) {
    console.error('[cron/reminders] Error:', err);
    const message = err instanceof Error ? err.message : 'Error ejecutando cron de recordatorios.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return runCronReminders(req);
}

export async function GET(req: NextRequest) {
  return runCronReminders(req);
}
