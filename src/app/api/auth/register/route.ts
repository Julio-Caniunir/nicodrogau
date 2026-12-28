import { NextRequest, NextResponse } from 'next/server';
import { signEmailVerifyToken } from '@/lib/auth';
import { createUser } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';
import { buildEmailVerificationEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { extractClientIp, getRegisterLimiter } from '@/lib/rate-limit';
import { formatRut, validateChileanRut } from '@/lib/rut';

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req);
    const rate = getRegisterLimiter().consume(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Demasiados registros desde esta conexión. Intenta en ${Math.ceil(rate.retryAfterSec / 60)} min.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      rut?: string;
      password?: string;
      website?: string; // Honeypot anti-bot
    };

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Solicitud rechazada.' }, { status: 400 });
    }

    const name = body.name?.trim() || '';
    const email = body.email?.trim().toLowerCase() || '';
    const phone = body.phone?.trim() || '';
    const rawRut = body.rut?.trim() || '';
    const password = body.password || '';

    if (name.length < 2 || !email.includes('@') || phone.length < 6 || password.length < 6) {
      return NextResponse.json(
        { error: 'Completa nombre, correo válido, teléfono y contraseña (mín. 6 caracteres).' },
        { status: 400 }
      );
    }

    if (!rawRut || !validateChileanRut(rawRut)) {
      return NextResponse.json(
        { error: 'Ingresa un RUT chileno válido (ej: 12.345.678-9).' },
        { status: 400 }
      );
    }

    const formattedRut = formatRut(rawRut);
    const user = await createUser({
      name,
      email,
      phone,
      rut: formattedRut,
      password,
      emailVerified: false,
    });

    let emailSent = false;
    if (isMailConfigured()) {
      try {
        const { siteUrl } = getLegalConfig();
        const token = await signEmailVerifyToken({ id: user.id, email: user.email });
        const verifyUrl = `${siteUrl}/verificar-correo?token=${encodeURIComponent(token)}`;
        const tpl = buildEmailVerificationEmail({ recipientName: user.name, verifyUrl });
        const res = await sendMail({
          to: user.email,
          subject: tpl.subject,
          html: tpl.html,
          text: tpl.text,
        });
        emailSent = res.sent;
      } catch (mailErr) {
        console.error('[register] Error enviando verificación de correo:', mailErr);
      }
    }

    return NextResponse.json(
      {
        ok: true,
        requiresVerification: true,
        email: user.email,
        emailSent,
        message: emailSent
          ? `¡Cuenta creada! Te enviamos un enlace de confirmación a ${user.email}. Ábrelo para poder iniciar sesión y reservar números.`
          : `Cuenta creada para ${user.email}. Aún debes confirmar tu correo (si no llegó, usa "Reenviar correo").`,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo registrar el usuario.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
