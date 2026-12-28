import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import { isAdminRole } from '@/lib/roles';
import { listOrders } from '@/lib/db';

const SAFE_FILENAME_RE = /^[a-f0-9-]+\.(jpg|jpeg|png|webp|pdf)$/i;

const MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const session = await getSessionPayload();
    if (!session) {
      return NextResponse.json({ error: 'Inicia sesión para ver comprobantes.' }, { status: 401 });
    }

    const { filename } = await context.params;
    if (!SAFE_FILENAME_RE.test(filename)) {
      return NextResponse.json({ error: 'Archivo inválido.' }, { status: 400 });
    }

    if (!isAdminRole(session.role)) {
      const expectedUrl = `/api/receipts/${filename}`;
      const orders = await listOrders({ status: 'ALL' });
      const ownsReceipt = orders.some(
        (o) => o.userId === session.sub && o.receiptUrl === expectedUrl
      );
      if (!ownsReceipt) {
        return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
      }
    }

    const filePath = path.join(process.cwd(), 'uploads', 'receipts', filename);
    const data = await fs.readFile(filePath);
    const ext = path.extname(filename).toLowerCase();

    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Comprobante no encontrado.' }, { status: 404 });
  }
}
