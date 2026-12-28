import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionPayload } from '@/lib/auth';
import {
  IMAGE_EXTENSIONS,
  MAX_GALLERY_VIDEOS,
  MAX_MEDIA_BYTES,
  VIDEO_EXTENSIONS,
} from '@/lib/media';
import { isAdminRole } from '@/lib/roles';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionPayload();
    if (!session || !isAdminRole(session.role)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const formData = await req.formData();
    const rawEntries = [
      ...formData.getAll('files'),
      ...formData.getAll('file'),
    ].filter((item): item is File => item instanceof File && item.size > 0);

    if (rawEntries.length === 0) {
      return NextResponse.json(
        { error: 'Selecciona al menos una imagen o video válido (JPG, PNG, WEBP, MP4 o WEBM).' },
        { status: 400 }
      );
    }

    const videoCount = rawEntries.filter((f) =>
      VIDEO_EXTENSIONS.has(path.extname(f.name || '').toLowerCase())
    ).length;
    if (videoCount > MAX_GALLERY_VIDEOS) {
      return NextResponse.json(
        { error: `Solo puedes subir hasta ${MAX_GALLERY_VIDEOS} videos por rifa.` },
        { status: 400 }
      );
    }

    const targetDir = path.join(process.cwd(), 'uploads', 'raffles');
    await fs.mkdir(targetDir, { recursive: true });

    const urls: string[] = [];
    for (const file of rawEntries) {
      if (file.size > MAX_MEDIA_BYTES) {
        return NextResponse.json(
          { error: `El archivo "${file.name}" supera el límite máximo de 15 MB.` },
          { status: 400 }
        );
      }
      const ext = path.extname(file.name || '').toLowerCase();
      if (!IMAGE_EXTENSIONS.has(ext) && !VIDEO_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          {
            error: `Formato no soportado en "${file.name}". Usa JPG, PNG, WEBP, MP4 o WEBM.`,
          },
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
    console.error('Error subiendo archivos de rifa:', err);
    return NextResponse.json(
      { error: 'No se pudieron guardar los archivos.' },
      { status: 500 }
    );
  }
}
