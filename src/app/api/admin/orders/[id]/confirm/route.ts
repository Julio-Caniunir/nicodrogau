import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { confirmOrderByAdmin } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';
import { buildOrderConfirmedEmail, isMailConfigured, sendMail } from '@/lib/mailer';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const { id } = await context.params;
    let adminNote: string | undefined;
    try {
      const body = (await req.json()) as { adminNote?: string };
      adminNote = body.adminNote;
    } catch {
      adminNote = undefined;
    }

    const order = await confirmOrderByAdmin(id, session.sub, adminNote);

    let emailSent = false;
    if (isMailConfigured() && order.user?.email) {
      try {
        const { siteUrl } = getLegalConfig();
        const tpl = buildOrderConfirmedEmail({
          recipientName: order.user.name,
          orderCode: order.orderCode,
          raffleTitle: order.raffle.title,
          totalAmount: order.totalAmount,
          ticketNumbers: order.tickets.map((t) => t.number),
          myTicketsUrl: `${siteUrl}/mis-tickets`,
          adminNote: order.adminNote,
        });
        const mailRes = await sendMail({
          to: order.user.email,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
        emailSent = mailRes.sent;
        if (!mailRes.sent) {
          console.error('Error enviando correo de confirmación de pedido:', mailRes.error);
        }
      } catch (mailErr) {
        console.error('Excepción enviando correo de confirmación:', mailErr);
      }
    }

    return NextResponse.json({ order, emailSent });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo confirmar el pedido.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
