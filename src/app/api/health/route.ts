import { NextResponse } from 'next/server';
import { ensureMysqlSeeded } from '@/lib/db-mysql';
import { getMysqlPool, isMysqlConfigured } from '@/lib/mysql';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isMysqlConfigured()) {
    return NextResponse.json({
      ok: true,
      database: 'local-json',
      message: 'Usando persistencia local (configura DB_HOST, DB_USER, DB_PASSWORD y DB_NAME en .env para activar MySQL).',
    });
  }

  try {
    await ensureMysqlSeeded();
    const pool = getMysqlPool();
    await pool.query('SELECT 1');
    return NextResponse.json({
      ok: true,
      database: 'mysql',
      message: 'Conexión MySQL activa y esquema verificado.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al conectar con MySQL';
    return NextResponse.json(
      {
        ok: false,
        database: 'mysql',
        error: message,
      },
      { status: 500 }
    );
  }
}
