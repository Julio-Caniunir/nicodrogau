import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { createBankAccount, listBankAccounts } from '@/lib/db';

export async function GET() {
  const session = await getSessionPayload();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
  }
  const banks = await listBankAccounts();
  return NextResponse.json({ banks });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }
    const body = (await req.json()) as {
      bankName?: string;
      accountType?: string;
      accountNumber?: string;
      holderName?: string;
      holderRut?: string;
      email?: string;
    };
    if (
      !body.bankName ||
      !body.accountType ||
      !body.accountNumber ||
      !body.holderName ||
      !body.holderRut ||
      !body.email
    ) {
      return NextResponse.json({ error: 'Completa todos los datos bancarios.' }, { status: 400 });
    }
    const bank = await createBankAccount({
      bankName: body.bankName,
      accountType: body.accountType,
      accountNumber: body.accountNumber,
      holderName: body.holderName,
      holderRut: body.holderRut,
      email: body.email,
    });
    return NextResponse.json({ bank }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al guardar cuenta bancaria.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
