import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload, setSessionCookie } from '@/lib/auth';
import { createOrderAndReserveTickets, getUserByEmail, getUserById } from '@/lib/db';
import { extractClientIp, getOrderLimiter } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionPayload();
    const sessionUser = session ? await getUserById(session.sub) : null;

    // Rate limit por IP para evitar acaparamiento masivo por bots (admins exentos)
    if (sessionUser?.role !== 'ADMIN') {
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
    const buyerRut = sessionUser?.rut || body.buyer?.rut?.trim() || null;

    if (buyerName.length < 2 || !buyerEmail.includes('@') || buyerPhone.length < 6) {
      return NextResponse.json(
        { error: 'Completa nombre, correo electrónico válido y teléfono de contacto.' },
        { status: 400 }
      );
    }

    const existedBefore = sessionUser ? true : Boolean(await getUserByEmail(buyerEmail));

    const { order, assignedUser } = await createOrderAndReserveTickets({
      raffleId: body.raffleId,
      buyer: {
        existingUserId: sessionUser?.id || null,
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

    // Solo iniciamos sesion automatica si es un usuario recien creado en este checkout
    if (!sessionUser && !existedBefore) {
      await setSessionCookie(assignedUser);
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo generar la reserva.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
