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

const DEFAULT_SITE_URL = 'https://nicodograu.cl';

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

function getContactEmail(): string {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'contacto@nicodograu.cl';
}

function getMailFrom(): string {
  const explicit = process.env.MAIL_FROM?.trim();
  if (explicit) return explicit;
  return `Nico Dograu <${getContactEmail()}>`;
}

function resolveSmtpPass(): string | undefined {
  const b64 = process.env.SMTP_PASS_B64?.trim();
  if (b64) {
    try {
      const decoded = Buffer.from(b64, 'base64').toString('utf8');
      if (decoded) return decoded;
    } catch {
      // Fallback a SMTP_PASS directo
    }
  }
  return process.env.SMTP_PASS?.trim() || undefined;
}

export function isMailConfigured(): boolean {
  if (process.env.RESEND_API_KEY?.trim()) return true;
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      resolveSmtpPass()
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
  const smtpPass = resolveSmtpPass();

  if (smtpHost && smtpUser && smtpPass) {
    const smtpPort = Number(process.env.SMTP_PORT || 465);
    try {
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

function renderEmailShell(params: {
  preheader: string;
  eyebrow: string;
  accentHex?: string;
  title: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  ctaBgHex?: string;
  ctaTextHex?: string;
  footnote?: string;
}): string {
  const siteUrl = getSiteUrl();
  const contactEmail = getContactEmail();
  const logoUrl = `${siteUrl}/images/brand/logo-nicodograu.png`;
  const accent = params.accentHex || '#FF5A1F';
  const ctaBg = params.ctaBgHex || '#FF5A1F';
  const ctaText = params.ctaTextHex || '#FFFFFF';
  const year = new Date().getFullYear();

  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px auto 0;">
        <tr>
          <td align="center" bgcolor="${ctaBg}" style="border-radius:12px;">
            <a href="${escapeHtml(params.ctaUrl)}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:${ctaText};text-decoration:none;border-radius:12px;letter-spacing:0.2px;">
              ${escapeHtml(params.ctaLabel)}
            </a>
          </td>
        </tr>
      </table>`
      : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <title>${escapeHtml(params.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#050608;font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased;">
  <!-- Preheader oculto para vista previa en Gmail / Hotmail -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#050608;">
    ${escapeHtml(params.preheader)}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#050608" style="background-color:#050608;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#0C1018;border:1px solid #1E293B;border-radius:20px;overflow:hidden;">
          <!-- Barra superior de acento -->
          <tr>
            <td height="5" bgcolor="${accent}" style="background-color:${accent};font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Cabecera con Logo Oficial -->
          <tr>
            <td align="center" bgcolor="#080B12" style="background-color:#080B12;padding:24px 24px 18px;border-bottom:1px solid #1A2232;">
              <a href="${siteUrl}" target="_blank" style="text-decoration:none;">
                <img src="${logoUrl}" width="124" alt="Nico Dograu" style="display:block;border:0;outline:none;height:auto;max-width:124px;margin:0 auto;" />
              </a>
              <p style="margin:10px 0 0;font-size:11px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:${accent};">
                ${escapeHtml(params.eyebrow)}
              </p>
            </td>
          </tr>

          <!-- Contenido principal -->
          <tr>
            <td align="center" style="padding:30px 28px 26px;">
              <h1 style="margin:0 0 14px;font-size:23px;line-height:1.25;font-weight:bold;color:#FFFFFF;text-align:center;">
                ${escapeHtml(params.title)}
              </h1>
              ${params.bodyHtml}
              ${ctaBlock}
              ${
                params.footnote
                  ? `<p style="margin:22px 0 0;font-size:12px;line-height:1.55;color:#64748B;text-align:center;">${params.footnote}</p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer formal -->
          <tr>
            <td align="center" bgcolor="#080B12" style="background-color:#080B12;padding:20px 24px;border-top:1px solid #1A2232;">
              <p style="margin:0 0 8px;font-size:12px;color:#94A3B8;">
                <a href="${siteUrl}" style="color:#E2E8F0;text-decoration:none;font-weight:bold;">Sorteos</a>
                &nbsp;&middot;&nbsp;
                <a href="${siteUrl}/verificar" style="color:#94A3B8;text-decoration:none;">Verificar</a>
                &nbsp;&middot;&nbsp;
                <a href="${siteUrl}/bases" style="color:#94A3B8;text-decoration:none;">Bases</a>
                &nbsp;&middot;&nbsp;
                <a href="${siteUrl}/privacidad" style="color:#94A3B8;text-decoration:none;">Privacidad</a>
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#64748B;">
                Contacto oficial: <a href="mailto:${escapeHtml(contactEmail)}" style="color:#FF8A5C;text-decoration:none;">${escapeHtml(contactEmail)}</a><br />
                &copy; ${year} nicodograu.cl &middot; Stickers Digitales Oficiales &amp; Sorteos Verificables en Chile
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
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
      html: renderEmailShell({
        preheader: `Te avisaremos cuando sea el sorteo de ${params.raffleTitle}.`,
        eyebrow: 'Aviso Oficial · nicodograu.cl',
        accentHex: '#FF5A1F',
        title: '¡Recordatorio activado!',
        bodyHtml: `
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
            ${greeting}, te avisaremos por correo cuando comience el sorteo de<br />
            <strong style="color:#FFFFFF;font-size:15px;">${safeTitle}</strong>.
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:1px solid #1E293B;border-radius:12px;">
            <tr>
              <td align="center" style="padding:14px 16px;">
                <p style="margin:0 0 4px;font-size:10px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#94A3B8;">
                  Fecha estimada del sorteo
                </p>
                <p style="margin:0;font-size:15px;font-weight:bold;color:#FDE68A;font-family:Courier New,monospace;">
                  ${safeDate}
                </p>
              </td>
            </tr>
          </table>`,
        ctaLabel: 'Ver Sorteo y Padrón',
        ctaUrl: params.raffleUrl,
        ctaBgHex: '#FF5A1F',
        ctaTextHex: '#FFFFFF',
        footnote:
          'Recibes este mensaje porque te suscribiste al recordatorio de este sorteo en nicodograu.cl.',
      }),
    };
  }

  if (params.kind === 'drawn' && params.winnerNumber) {
    const safeWinner = escapeHtml(params.winnerNumber);
    return {
      subject: `Resultado oficial · Ganador #${params.winnerNumber} · ${params.raffleTitle}`,
      text: `${greeting}, el sorteo "${params.raffleTitle}" ya se realizó. Número ganador: #${params.winnerNumber}. Revisa el acta y auditoría aquí: ${params.raffleUrl}`,
      html: renderEmailShell({
        preheader: `¡Ya salió el número ganador #${params.winnerNumber} de ${params.raffleTitle}!`,
        eyebrow: 'Resultado Oficial Auditado',
        accentHex: '#10B981',
        title: '¡Ya salió el ganador!',
        bodyHtml: `
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
            ${greeting}, el sorteo de <strong style="color:#FFFFFF;">${safeTitle}</strong> ya se ejecutó bajo sistema <strong style="color:#E2E8F0;">Sobre Sellado (SHA-256 + drand.sh)</strong>.
          </p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:2px solid #FF5A1F;border-radius:14px;">
            <tr>
              <td align="center" style="padding:20px 16px;">
                <p style="margin:0 0 6px;font-size:11px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#94A3B8;">
                  Número Ganador Oficial
                </p>
                <p style="margin:0;font-size:42px;line-height:1.1;font-weight:900;color:#FF7A45;font-family:Courier New,monospace;letter-spacing:2px;">
                  #${safeWinner}
                </p>
              </td>
            </tr>
          </table>`,
        ctaLabel: 'Verificar Resultado Público',
        ctaUrl: params.raffleUrl,
        ctaBgHex: '#10B981',
        ctaTextHex: '#06070A',
        footnote: `Acta verificable en línea: <a href="${safeUrl}" style="color:#10B981;text-decoration:none;">${safeUrl}</a>`,
      }),
    };
  }

  return {
    subject: `¡Ya empieza el sorteo! · ${params.raffleTitle}`,
    text: `${greeting}, el sorteo de "${params.raffleTitle}" (${params.drawDateLabel}) está por comenzar / en curso. Entra aquí para seguirlo: ${params.raffleUrl}`,
    html: renderEmailShell({
      preheader: `Llegó la hora: entra al sorteo de ${params.raffleTitle}.`,
      eyebrow: '¡Llegó el momento!',
      accentHex: '#FF5A1F',
      title: 'Ya se viene el sorteo',
      bodyHtml: `
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
          ${greeting}, te avisamos tal como pediste: el sorteo de<br />
          <strong style="color:#FFFFFF;font-size:15px;">${safeTitle}</strong><br />
          está por comenzar.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:1px solid #FF5A1F;border-radius:12px;">
          <tr>
            <td align="center" style="padding:12px 16px;">
              <p style="margin:0;font-size:13px;color:#FDE68A;font-weight:bold;">
                Programado: ${safeDate}
              </p>
            </td>
          </tr>
        </table>`,
      ctaLabel: 'Entrar al Sorteo en Vivo',
      ctaUrl: params.raffleUrl,
      ctaBgHex: '#FF5A1F',
      ctaTextHex: '#FFFFFF',
      footnote:
        'Sigue el sorteo en vivo y audita el padrón congelado en tiempo real.',
    }),
  };
}

export function buildPasswordResetEmail(params: {
  recipientName?: string | null;
  resetUrl: string;
}): { subject: string; html: string; text: string } {
  const greeting = params.recipientName?.trim()
    ? `Hola ${escapeHtml(params.recipientName.trim())}`
    : 'Hola';
  const safeUrl = escapeHtml(params.resetUrl);

  return {
    subject: 'Restablece tu contraseña · nicodograu.cl',
    text: `${greeting}, recibimos una solicitud para cambiar tu contraseña en nicodograu.cl. Abre este enlace (válido por 1 hora y de un solo uso): ${params.resetUrl} . Si no fuiste tú, ignora este correo.`,
    html: renderEmailShell({
      preheader: 'Usa este enlace válido por 1 hora para crear una nueva contraseña.',
      eyebrow: 'Seguridad de la Cuenta',
      accentHex: '#FF5A1F',
      title: 'Restablece tu contraseña',
      bodyHtml: `
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
          ${greeting}, usa el siguiente botón para definir una nueva contraseña en tu cuenta de <strong style="color:#FFFFFF;">nicodograu.cl</strong>.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:1px solid #1E293B;border-radius:12px;">
          <tr>
            <td align="center" style="padding:12px 16px;">
              <p style="margin:0;font-size:12px;color:#94A3B8;">
                Válido por <strong style="color:#FDE68A;">1 hora</strong> &middot; <strong style="color:#E2E8F0;">Un solo uso</strong>
              </p>
            </td>
          </tr>
        </table>`,
      ctaLabel: 'Crear Nueva Contraseña',
      ctaUrl: params.resetUrl,
      ctaBgHex: '#FF5A1F',
      ctaTextHex: '#FFFFFF',
      footnote: `Si no solicitaste este cambio, ignora este correo.<br /><span style="word-break:break-all;color:#475569;">Enlace directo: ${safeUrl}</span>`,
    }),
  };
}

function formatClpSimple(amount: number): string {
  return '$' + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function buildOrderConfirmedEmail(params: {
  recipientName?: string | null;
  orderCode: string;
  raffleTitle: string;
  totalAmount: number;
  ticketNumbers: string[];
  myTicketsUrl: string;
  adminNote?: string | null;
}): { subject: string; html: string; text: string } {
  const greeting = params.recipientName?.trim()
    ? `Hola ${escapeHtml(params.recipientName.trim())}`
    : 'Hola';
  const safeCode = escapeHtml(params.orderCode);
  const safeTitle = escapeHtml(params.raffleTitle);
  const formattedTotal = formatClpSimple(params.totalAmount);
  const sortedNumbers = [...params.ticketNumbers].sort();
  const visibleNumbers = sortedNumbers.slice(0, 40);
  const extraCount = Math.max(0, sortedNumbers.length - visibleNumbers.length);
  const badgesHtml = visibleNumbers
    .map(
      (num) =>
        `<span style="display:inline-block;margin:3px;padding:6px 10px;border-radius:8px;background-color:#0F172A;border:1px solid #10B981;color:#6EE7B7;font-family:Courier New,monospace;font-size:13px;font-weight:bold;">#${escapeHtml(num)}</span>`
    )
    .join('');
  const extraHtml =
    extraCount > 0
      ? `<p style="margin:10px 0 0;font-size:12px;color:#94A3B8;">y <strong style="color:#E2E8F0;">${extraCount} número${extraCount === 1 ? '' : 's'} más</strong> en tu cuenta.</p>`
      : '';
  const noteHtml = params.adminNote?.trim()
    ? `<p style="margin:14px 0 0;font-size:12px;line-height:1.5;color:#94A3B8;text-align:center;">Nota del equipo: <em style="color:#CBD5E1;">${escapeHtml(params.adminNote.trim())}</em></p>`
    : '';
  const plainNumbers =
    visibleNumbers.map((n) => `#${n}`).join(', ') +
    (extraCount > 0 ? ` y ${extraCount} más` : '');

  return {
    subject: `¡Pago confirmado! Pedido ${params.orderCode} · ${params.raffleTitle}`,
    text: `${greeting}, tu pago del pedido ${params.orderCode} (${formattedTotal}) para "${params.raffleTitle}" fue confirmado. Tus números (${sortedNumbers.length}): ${plainNumbers}. Revisa y descarga tus stickers HD aquí: ${params.myTicketsUrl}`,
    html: renderEmailShell({
      preheader: `¡Confirmamos tu pedido ${params.orderCode}! Ya tienes ${sortedNumbers.length} sticker(s) y número(s) activos.`,
      eyebrow: 'Pago Confirmado · Stickers Desbloqueados',
      accentHex: '#10B981',
      title: '¡Tu participación está confirmada!',
      bodyHtml: `
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
          ${greeting}, validamos tu transferencia del pedido <strong style="color:#FFFFFF;">${safeCode}</strong> por <strong style="color:#6EE7B7;">${formattedTotal}</strong> para<br />
          <strong style="color:#FFFFFF;font-size:15px;">${safeTitle}</strong>.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:1px solid #1E293B;border-radius:14px;">
          <tr>
            <td align="center" style="padding:18px 14px;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#94A3B8;">
                Tus ${sortedNumbers.length} Número${sortedNumbers.length === 1 ? '' : 's'} Confirmado${sortedNumbers.length === 1 ? '' : 's'}
              </p>
              <div style="text-align:center;line-height:1.4;">
                ${badgesHtml || '<span style="color:#94A3B8;font-size:13px;">Disponibles en tu cuenta</span>'}
              </div>
              ${extraHtml}
            </td>
          </tr>
        </table>
        ${noteHtml}`,
      ctaLabel: 'Ver Mis Stickers y Descargar HD',
      ctaUrl: params.myTicketsUrl,
      ctaBgHex: '#10B981',
      ctaTextHex: '#06070A',
      footnote:
        'Tus stickers digitales oficiales ya están desbloqueados en <strong>Mis Stickers</strong> y tus números figuran en el padrón público verificable.',
    }),
  };
}

export function buildOrderRejectedEmail(params: {
  recipientName?: string | null;
  orderCode: string;
  raffleTitle: string;
  totalAmount: number;
  reason?: string | null;
  raffleUrl: string;
  myTicketsUrl: string;
}): { subject: string; html: string; text: string } {
  const greeting = params.recipientName?.trim()
    ? `Hola ${escapeHtml(params.recipientName.trim())}`
    : 'Hola';
  const safeCode = escapeHtml(params.orderCode);
  const safeTitle = escapeHtml(params.raffleTitle);
  const formattedTotal = formatClpSimple(params.totalAmount);
  const cleanReason =
    params.reason?.trim() ||
    'No fue posible validar la transferencia con el comprobante enviado.';
  const safeReason = escapeHtml(cleanReason);

  return {
    subject: `Pedido ${params.orderCode} no validado · ${params.raffleTitle}`,
    text: `${greeting}, no pudimos validar el pago de tu pedido ${params.orderCode} (${formattedTotal}) para "${params.raffleTitle}". Motivo: ${cleanReason}. Los números fueron liberados. Puedes revisar tu historial en ${params.myTicketsUrl} o volver a participar en ${params.raffleUrl}. Si crees que es un error, escríbenos a ${getContactEmail()}.`,
    html: renderEmailShell({
      preheader: `No pudimos validar tu comprobante del pedido ${params.orderCode}. Revisa el motivo aquí.`,
      eyebrow: 'Revisión de Comprobante',
      accentHex: '#F43F5E',
      title: 'No pudimos validar tu pago',
      bodyHtml: `
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
          ${greeting}, revisamos tu pedido <strong style="color:#FFFFFF;">${safeCode}</strong> (${formattedTotal}) para <strong style="color:#FFFFFF;">${safeTitle}</strong> y no fue posible aprobarlo.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#1A0B10;border:1px solid #881337;border-radius:12px;">
          <tr>
            <td align="center" style="padding:14px 16px;">
              <p style="margin:0 0 4px;font-size:10px;font-weight:bold;letter-spacing:1.4px;text-transform:uppercase;color:#FDA4AF;">
                Motivo informado
              </p>
              <p style="margin:0;font-size:13px;line-height:1.5;color:#FFE4E6;">
                ${safeReason}
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0;font-size:13px;line-height:1.55;color:#94A3B8;text-align:center;">
          Los números reservados se liberaron automáticamente. Si ya realizaste la transferencia o crees que hubo un error, contáctanos con tu comprobante.
        </p>`,
      ctaLabel: 'Ver Sorteo / Participar de Nuevo',
      ctaUrl: params.raffleUrl,
      ctaBgHex: '#FF5A1F',
      ctaTextHex: '#FFFFFF',
      footnote: `¿Crees que fue un error? Escríbenos a <a href="mailto:${escapeHtml(getContactEmail())}" style="color:#FF8A5C;text-decoration:none;">${escapeHtml(getContactEmail())}</a> indicando el código <strong>${safeCode}</strong>.`,
    }),
  };
}

export function buildNewsletterWelcomeEmail(params: {
  recipientName?: string | null;
  unsubscribeUrl: string;
}): { subject: string; html: string; text: string } {
  const greeting = params.recipientName?.trim()
    ? `Hola ${escapeHtml(params.recipientName.trim())}`
    : 'Hola';
  const siteUrl = getSiteUrl();
  const safeUnsub = escapeHtml(params.unsubscribeUrl);

  return {
    subject: '¡Suscripción confirmada! Te avisaremos de nuevas rifas · nicodograu.cl',
    text: `${greeting}, te suscribiste a los avisos de nuevas rifas en nicodograu.cl. Serás de los primeros en enterarte cuando lancemos el próximo sorteo oficial. Para darte de baja en cualquier momento: ${params.unsubscribeUrl}`,
    html: renderEmailShell({
      preheader: 'Serás de los primeros en enterarte cuando lancemos una nueva rifa en nicodograu.cl.',
      eyebrow: 'Lista de Avisos · Nuevos Sorteos',
      accentHex: '#FF5A1F',
      title: '¡Ya estás en la lista!',
      bodyHtml: `
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
          ${greeting}, confirmamos tu suscripción a los avisos oficiales de <strong style="color:#FFFFFF;">nicodograu.cl</strong>.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:1px solid #1E293B;border-radius:12px;">
          <tr>
            <td align="center" style="padding:14px 16px;">
              <p style="margin:0;font-size:13px;line-height:1.55;color:#E2E8F0;">
                Solo te escribiremos cuando lancemos una <strong style="color:#FF8A5C;">nueva rifa oficial</strong> o novedades importantes. Cero spam.
              </p>
            </td>
          </tr>
        </table>`,
      ctaLabel: 'Ir a nicodograu.cl',
      ctaUrl: siteUrl,
      ctaBgHex: '#FF5A1F',
      ctaTextHex: '#FFFFFF',
      footnote: `¿Quieres darte de baja? <a href="${safeUnsub}" style="color:#94A3B8;text-decoration:underline;">Cancelar suscripción</a>.`,
    }),
  };
}

export function buildNewRaffleAnnouncementEmail(params: {
  recipientName?: string | null;
  raffleTitle: string;
  raffleSubtitle?: string | null;
  raffleUrl: string;
  ticketPrice: number;
  drawDateLabel: string;
  unsubscribeUrl: string;
}): { subject: string; html: string; text: string } {
  const greeting = params.recipientName?.trim()
    ? `Hola ${escapeHtml(params.recipientName.trim())}`
    : 'Hola';
  const safeSubtitle = params.raffleSubtitle?.trim() ? escapeHtml(params.raffleSubtitle.trim()) : '';
  const priceLabel = formatClpSimple(params.ticketPrice);
  const safeDate = escapeHtml(params.drawDateLabel);
  const safeUnsub = escapeHtml(params.unsubscribeUrl);

  return {
    subject: `¡Nueva rifa disponible! · ${params.raffleTitle}`,
    text: `${greeting}, acabamos de lanzar una nueva rifa en nicodograu.cl: "${params.raffleTitle}" (${priceLabel} por sticker/número · sorteo ${params.drawDateLabel}). Participa aquí: ${params.raffleUrl} . Darse de baja: ${params.unsubscribeUrl}`,
    html: renderEmailShell({
      preheader: `Ya está abierta "${params.raffleTitle}" desde ${priceLabel}. ¡Elige tus números antes de que se agoten!`,
      eyebrow: 'Nuevo Sorteo Disponible',
      accentHex: '#FF5A1F',
      title: params.raffleTitle,
      bodyHtml: `
        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
          ${greeting}, ¡acabamos de abrir un nuevo sorteo en <strong style="color:#FFFFFF;">nicodograu.cl</strong>!${
            safeSubtitle ? `<br /><span style="color:#94A3B8;">${safeSubtitle}</span>` : ''
          }
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:1px solid #FF5A1F;border-radius:14px;">
          <tr>
            <td align="center" style="padding:16px;">
              <p style="margin:0 0 6px;font-size:10px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#94A3B8;">
                Valor desde
              </p>
              <p style="margin:0 0 10px;font-size:28px;font-weight:900;color:#FF7A45;font-family:Courier New,monospace;">
                ${priceLabel}
              </p>
              <p style="margin:0;font-size:12px;color:#FDE68A;font-weight:bold;">
                Fecha estimada del sorteo: ${safeDate}
              </p>
            </td>
          </tr>
        </table>`,
      ctaLabel: 'Elegir mis Números Ahora',
      ctaUrl: params.raffleUrl,
      ctaBgHex: '#FF5A1F',
      ctaTextHex: '#FFFFFF',
      footnote: `Recibes este aviso porque te suscribiste en nicodograu.cl. <a href="${safeUnsub}" style="color:#94A3B8;text-decoration:underline;">Darme de baja</a>.`,
    }),
  };
}

export function buildEmailVerificationEmail(params: {
  recipientName?: string | null;
  verifyUrl: string;
}): { subject: string; html: string; text: string } {
  const greeting = params.recipientName?.trim()
    ? `Hola ${escapeHtml(params.recipientName.trim())}`
    : 'Hola';
  const safeUrl = escapeHtml(params.verifyUrl);

  return {
    subject: 'Confirma tu correo para activar tu cuenta · nicodograu.cl',
    text: `${greeting}, confirma tu correo en nicodograu.cl abriendo este enlace (válido por 24 horas): ${params.verifyUrl} . Una vez confirmado podrás iniciar sesión y reservar tus números.`,
    html: renderEmailShell({
      preheader: 'Haz clic en el botón para confirmar tu correo y activar tu cuenta en nicodograu.cl.',
      eyebrow: 'Activación de Cuenta',
      accentHex: '#10B981',
      title: 'Confirma tu correo electrónico',
      bodyHtml: `
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#CBD5E1;text-align:center;">
          ${greeting}, gracias por registrarte en <strong style="color:#FFFFFF;">nicodograu.cl</strong>. Para iniciar sesión y reservar números, primero confirma tu correo.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07090E;border:1px solid #1E293B;border-radius:12px;">
          <tr>
            <td align="center" style="padding:12px 16px;">
              <p style="margin:0;font-size:12px;color:#94A3B8;">
                Enlace válido por <strong style="color:#FDE68A;">24 horas</strong> &middot; Protege tu cuenta y tus stickers
              </p>
            </td>
          </tr>
        </table>`,
      ctaLabel: 'Confirmar mi Correo',
      ctaUrl: params.verifyUrl,
      ctaBgHex: '#10B981',
      ctaTextHex: '#06070A',
      footnote: `Si no creaste esta cuenta, puedes ignorar este mensaje.<br /><span style="word-break:break-all;color:#475569;">Enlace directo: ${safeUrl}</span>`,
    }),
  };
}
