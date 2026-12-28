import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload, signPasswordResetToken } from '@/lib/auth';
import { getUserById } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';
import { buildPasswordResetEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { isSuperAdminRole } from '@/lib/roles';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session || !isSuperAdminRole(session.role)) {
      return NextResponse.json(
        { error: 'Solo el SUPERADMIN puede enviar enlaces de recuperación.' },
        { status: 403 }
      );
    }

    if (!isMailConfigured()) {
      return NextResponse.json(
        { error: 'El correo SMTP no está configurado en el servidor.' },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const user = await getUserById(id);
    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
    }

    const { siteUrl } = getLegalConfig();
    const token = await signPasswordResetToken(user);
    const resetUrl = `${siteUrl}/recuperar?token=${encodeURIComponent(token)}`;
    const tpl = buildPasswordResetEmail({ recipientName: user.name, resetUrl });
    const result = await sendMail({
      to: user.email,
      subject: tpl.subject,
      html: tpl.html,
      text: tpl.text,
    });

    if (!result.sent) {
      return NextResponse.json(
        { error: result.error || 'No se pudo enviar el correo de recuperación.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: `Enlace de recuperación enviado a ${user.email}. Recuerda revisar también la carpeta de Spam o Correo no deseado.`,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Error enviando el enlace de recuperación.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
