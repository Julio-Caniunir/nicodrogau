import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload, signEmailVerifyToken } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { createOrderAndReserveTickets, createUser, getUserByEmail, getUserById } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';
import { buildEmailVerificationEmail, isMailConfigured, sendMail } from '@/lib/mailer';
import { extractClientIp, getOrderLimiter } from '@/lib/rate-limit';
import { formatRut, validateChileanRut } from '@/lib/rut';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionPayload();
    const sessionUser = session ? await getUserById(session.sub) : null;

    // Rate limit por IP para evitar acaparamiento masivo por bots (admins exentos)
    if (!isAdminRole(sessionUser?.role)) {
      const ip = extractClientIp(req);
      const rate = getOrderLimiter().consume(ip);
      if (!rate.allowed) {
        return NextResponse.json(
          {
            error: `Límite temporal de reservas alcanzado. Espera ${Math.ceil(rate.retryAfterSec / 60)} min o sube el comprobante de tus pedidos activos.`,
          },
          { status: 429 }
        );
      }
    }

    const body = (await req.json()) as {
      raffleId?: string;
      packId?: string | null;
      randomQuantity?: number;
      selectedNumbers?: string[];
      acceptedTerms?: boolean;
      website?: string; // Honeypot anti-bot
      buyer?: {
        name?: string;
        email?: string;
        phone?: string;
        rut?: string;
        password?: string;
      };
    };

    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Reserva rechazada.' }, { status: 400 });
    }

    if (body.acceptedTerms === false) {
      return NextResponse.json(
        { error: 'Debes aceptar las Bases del Sorteo y Política de Privacidad para reservar.' },
        { status: 400 }
      );
    }

    if (!body.raffleId) {
      return NextResponse.json({ error: 'Falta identificar la rifa.' }, { status: 400 });
    }

    const buyerName = sessionUser?.name || body.buyer?.name?.trim() || '';
    const buyerEmail = (sessionUser?.email || body.buyer?.email?.trim() || '').toLowerCase();
    const buyerPhone = sessionUser?.phone || body.buyer?.phone?.trim() || '';
    const rawBuyerRut = sessionUser?.rut || body.buyer?.rut?.trim() || '';

    if (buyerName.length < 2 || !buyerEmail.includes('@') || buyerPhone.length < 6) {
      return NextResponse.json(
        { error: 'Completa nombre, correo electrónico válido y teléfono de contacto.' },
        { status: 400 }
      );
    }

    if (!sessionUser) {
      if (!rawBuyerRut || !validateChileanRut(rawBuyerRut)) {
        return NextResponse.json(
          { error: 'Ingresa un RUT chileno válido (ej: 12.345.678-9).' },
          { status: 400 }
        );
      }

      const formattedRut = formatRut(rawBuyerRut);
      const existingByEmail = await getUserByEmail(buyerEmail);
      if (existingByEmail) {
        if (!isAdminRole(existingByEmail.role) && !existingByEmail.emailVerifiedAt) {
          return NextResponse.json(
            {
              error:
                'Tu cuenta aún no está verificada. Confirma el enlace enviado a tu correo antes de reservar números.',
              code: 'EMAIL_NOT_VERIFIED',
              requiresVerification: true,
              email: existingByEmail.email,
            },
            { status: 403 }
          );
        }
        return NextResponse.json(
          {
            error:
              'Ya existe una cuenta registrada con ese correo. Inicia sesión para reservar tus números.',
            code: 'LOGIN_REQUIRED',
          },
          { status: 401 }
        );
      }

      // Opción B estricta: crear la cuenta sin verificar, enviar correo y bloquear reserva hasta confirmar
      const tempPass =
        body.buyer?.password && body.buyer.password.length >= 6
          ? body.buyer.password
          : crypto.randomBytes(12).toString('base64url');
      const newUser = await createUser({
        name: buyerName,
        email: buyerEmail,
        phone: buyerPhone,
        rut: formattedRut,
        password: tempPass,
        emailVerified: false,
      });

      if (isMailConfigured()) {
        try {
          const { siteUrl } = getLegalConfig();
          const token = await signEmailVerifyToken({ id: newUser.id, email: newUser.email });
          const verifyUrl = `${siteUrl}/verificar-correo?token=${encodeURIComponent(token)}`;
          const tpl = buildEmailVerificationEmail({ recipientName: newUser.name, verifyUrl });
          await sendMail({
            to: newUser.email,
            subject: tpl.subject,
            html: tpl.html,
            text: tpl.text,
          });
        } catch (mailErr) {
          console.error('[orders] Error enviando verificación:', mailErr);
        }
      }

      return NextResponse.json(
        {
          error: `Creamos tu cuenta y te enviamos un enlace de confirmación a ${newUser.email}. Confírmalo primero (revisa también Spam) para poder reservar tus números.`,
          code: 'EMAIL_NOT_VERIFIED',
          requiresVerification: true,
          email: newUser.email,
        },
        { status: 403 }
      );
    }

    if (!isAdminRole(sessionUser.role) && !sessionUser.emailVerifiedAt) {
      return NextResponse.json(
        {
          error:
            'Debes confirmar tu correo electrónico antes de reservar números. Revisa tu bandeja o Spam.',
          code: 'EMAIL_NOT_VERIFIED',
          requiresVerification: true,
          email: sessionUser.email,
        },
        { status: 403 }
      );
    }

    const buyerRut = sessionUser.rut || (rawBuyerRut ? formatRut(rawBuyerRut) : null);

    const { order, assignedUser } = await createOrderAndReserveTickets({
      raffleId: body.raffleId,
      buyer: {
        existingUserId: sessionUser.id,
        name: buyerName,
        email: buyerEmail,
        phone: buyerPhone,
        rut: buyerRut,
        password: body.buyer?.password,
      },
      packId: body.packId || null,
      randomQuantity: body.randomQuantity,
      selectedNumbers: body.selectedNumbers,
    });

    void assignedUser;

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo generar la reserva.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
