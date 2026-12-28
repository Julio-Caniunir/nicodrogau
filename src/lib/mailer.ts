import nodemailer from 'nodemailer';

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendMailResult {
  sent: boolean;
  provider: 'resend' | 'smtp' | 'dev-log';
  error?: string;
}

function getMailFrom(): string {
  const explicit = process.env.MAIL_FROM?.trim();
  if (explicit) return explicit;
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'contacto@nicodograu.cl';
  return `Nico Dograu <${contact}>`;
}

export function isMailConfigured(): boolean {
  if (process.env.RESEND_API_KEY?.trim()) return true;
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export async function sendMail(input: SendMailInput): Promise<SendMailResult> {
  const from = getMailFrom();
  const resendKey = process.env.RESEND_API_KEY?.trim();

  // 1) Resend (API HTTP — ideal para entregabilidad alta)
  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      });
      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        return {
          sent: false,
          provider: 'resend',
          error: `Resend HTTP ${res.status}: ${errBody.slice(0, 160)}`,
        };
      }
      return { sent: true, provider: 'resend' };
    } catch (err) {
      return {
        sent: false,
        provider: 'resend',
        error: err instanceof Error ? err.message : 'Error de red enviando con Resend',
      };
    }
  }

  // 2) SMTP directo (cPanel / Brevo / etc.)
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      const secure = smtpPort === 465 || process.env.SMTP_SECURE === 'true';
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      await transporter.sendMail({
        from,
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
      });
      return { sent: true, provider: 'smtp' };
    } catch (err) {
      return {
        sent: false,
        provider: 'smtp',
        error: err instanceof Error ? err.message : 'Error enviando por SMTP',
      };
    }
  }

  // 3) Modo desarrollo sin credenciales de correo configuradas
  console.log(`[MAILER-DEV] To=${input.to} | Subject=${input.subject}`);
  return { sent: false, provider: 'dev-log', error: 'Correo no configurado en .env' };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildRaffleReminderEmail(params: {
  kind: 'subscribed' | 'starting' | 'drawn';
  raffleTitle: string;
  raffleUrl: string;
  drawDateLabel: string;
  winnerNumber?: string | null;
  recipientName?: string | null;
}): { subject: string; html: string; text: string } {
  const greeting = params.recipientName?.trim()
    ? `Hola ${escapeHtml(params.recipientName.trim())}`
    : 'Hola';
  const safeTitle = escapeHtml(params.raffleTitle);
  const safeDate = escapeHtml(params.drawDateLabel);
  const safeUrl = escapeHtml(params.raffleUrl);

  if (params.kind === 'subscribed') {
    return {
      subject: `Recordatorio activado · ${params.raffleTitle}`,
      text: `${greeting}, activaste el recordatorio para el sorteo "${params.raffleTitle}" (${params.drawDateLabel}). Te avisaremos por correo. Ver detalles: ${params.raffleUrl}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#06070a;color:#f8fafc;padding:28px;border-radius:16px;max-width:560px;margin:0 auto;border:1px solid #1e293b;">
          <p style="color:#ff7a45;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 12px;">nicodograu.cl · Aviso Oficial</p>
          <h1 style="font-size:22px;margin:0 0 12px;color:#ffffff;">¡Recordatorio activado!</h1>
          <p style="font-size:14px;color:#cbd5e1;line-height:1.6;">${greeting}, te avisaremos por correo cuando sea el sorteo de <strong style="color:#ffffff;">${safeTitle}</strong>.</p>
          <p style="font-size:13px;color:#94a3b8;background:#0d1118;padding:12px 14px;border-radius:10px;border:1px solid #1e293b;">Fecha estimada: <strong style="color:#fde68a;">${safeDate}</strong></p>
          <a href="${safeUrl}" style="display:inline-block;margin-top:16px;padding:12px 22px;background:#ff5a1f;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;border-radius:10px;">Ver Sorteo y Padrón</a>
          <p style="font-size:11px;color:#64748b;margin-top:20px;">Recibes este mensaje porque te suscribiste al aviso de este sorteo en nicodograu.cl.</p>
        </div>`,
    };
  }

  if (params.kind === 'drawn' && params.winnerNumber) {
    const safeWinner = escapeHtml(params.winnerNumber);
    return {
      subject: `Resultado oficial · Ganador #${params.winnerNumber} · ${params.raffleTitle}`,
      text: `${greeting}, el sorteo "${params.raffleTitle}" ya se realizó. Número ganador: #${params.winnerNumber}. Revisa el acta y auditoría aquí: ${params.raffleUrl}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#06070a;color:#f8fafc;padding:28px;border-radius:16px;max-width:560px;margin:0 auto;border:1px solid #1e293b;">
          <p style="color:#10b981;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 12px;">Resultado Oficial · nicodograu.cl</p>
          <h1 style="font-size:22px;margin:0 0 12px;color:#ffffff;">¡Ya salió el ganador!</h1>
          <p style="font-size:14px;color:#cbd5e1;line-height:1.6;">${greeting}, el sorteo de <strong style="color:#ffffff;">${safeTitle}</strong> ya se ejecutó.</p>
          <div style="margin:16px 0;padding:16px;text-align:center;background:#0d1118;border-radius:12px;border:1px solid #ff5a1f;">
            <p style="font-size:11px;color:#94a3b8;margin:0;text-transform:uppercase;letter-spacing:1.5px;">Número Ganador</p>
            <p style="font-size:38px;font-weight:900;color:#ff7a45;margin:6px 0 0;font-family:monospace;">#${safeWinner}</p>
          </div>
          <a href="${safeUrl}" style="display:inline-block;margin-top:8px;padding:12px 22px;background:#10b981;color:#06070a;font-weight:700;font-size:14px;text-decoration:none;border-radius:10px;">Verificar Resultado Público</a>
        </div>`,
    };
  }

  return {
    subject: `¡Ya empieza el sorteo! · ${params.raffleTitle}`,
    text: `${greeting}, el sorteo de "${params.raffleTitle}" (${params.drawDateLabel}) está por comenzar / en curso. Entra aquí para seguirlo: ${params.raffleUrl}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;background:#06070a;color:#f8fafc;padding:28px;border-radius:16px;max-width:560px;margin:0 auto;border:1px solid #1e293b;">
        <p style="color:#ff7a45;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin:0 0 12px;">¡Llegó el momento! · nicodograu.cl</p>
        <h1 style="font-size:22px;margin:0 0 12px;color:#ffffff;">Ya se viene el sorteo</h1>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.6;">${greeting}, te avisamos tal como pediste: el sorteo de <strong style="color:#ffffff;">${safeTitle}</strong> (${safeDate}) está por realizarse.</p>
        <a href="${safeUrl}" style="display:inline-block;margin-top:16px;padding:12px 22px;background:#ff5a1f;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;border-radius:10px;">Entrar al Sorteo en Vivo</a>
      </div>`,
  };
}
