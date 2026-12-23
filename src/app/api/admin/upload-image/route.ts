import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionPayload();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const formData = await req.formData();
    const rawEntries = [
      ...formData.getAll('files'),
      ...formData.getAll('file'),
    ].filter((item): item is File => item instanceof File && item.size > 0);

    if (rawEntries.length === 0) {
      return NextResponse.json(
        { error: 'Selecciona al menos una imagen válida (JPG, PNG o WEBP).' },
        { status: 400 }
      );
    }

    const targetDir = path.join(process.cwd(), 'uploads', 'raffles');
    await fs.mkdir(targetDir, { recursive: true });

    const urls: string[] = [];
    for (const file of rawEntries) {
      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
          { error: `La imagen "${file.name}" supera el límite de 8 MB.` },
          { status: 400 }
        );
      }
      const ext = path.extname(file.name || '').toLowerCase();
      if (!ALLOWED_EXT.has(ext)) {
        return NextResponse.json(
          { error: `Formato no soportado en "${file.name}". Usa JPG, PNG o WEBP.` },
          { status: 400 }
        );
      }

      const safeName = `${crypto.randomUUID()}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(targetDir, safeName), buffer);
      urls.push(`/api/uploads/raffles/${safeName}`);
    }

    return NextResponse.json({ urls }, { status: 201 });
  } catch (err) {
    console.error('Error subiendo imágenes de rifa:', err);
    return NextResponse.json({ error: 'No se pudieron guardar las imágenes.' }, { status: 500 });
  }
}
