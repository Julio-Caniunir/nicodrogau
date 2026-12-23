import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getOrderByCode, submitTransferProof } from '@/lib/db';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const { orderCode } = await context.params;
    const existing = await getOrderByCode(orderCode);
    if (!existing) {
      return NextResponse.json({ error: 'Pedido no encontrado.' }, { status: 404 });
    }

    const contentType = req.headers.get('content-type') || '';
    let transferReference = '';
    let receiptUrl: string | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      transferReference = String(formData.get('transferReference') || '').trim();
      const file = formData.get('receipt');

      if (file && file instanceof File && file.size > 0) {
        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: 'El comprobante supera el límite máximo de 5 MB.' },
            { status: 400 }
          );
        }
        const ext = path.extname(file.name || '').toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          return NextResponse.json(
            { error: 'Formato inválido. Sube JPG, PNG, WEBP o PDF.' },
            { status: 400 }
          );
        }

        const uploadsDir = path.join(process.cwd(), 'uploads', 'receipts');
        await fs.mkdir(uploadsDir, { recursive: true });
        const safeName = `${crypto.randomUUID()}${ext}`;
        const buffer = Buffer.from(await file.arrayBuffer());
        await fs.writeFile(path.join(uploadsDir, safeName), buffer);
        receiptUrl = `/api/receipts/${safeName}`;
      }
    } else {
      const body = (await req.json()) as { transferReference?: string };
      transferReference = body.transferReference?.trim() || '';
    }

    if (!receiptUrl && !transferReference) {
      return NextResponse.json(
        { error: 'Adjunta la imagen/PDF del comprobante o indica el N° de operación.' },
        { status: 400 }
      );
    }

    const updated = await submitTransferProof({
      orderCode,
      receiptUrl,
      transferReference: transferReference || 'Comprobante adjunto',
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo registrar el comprobante.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
