import { NextRequest, NextResponse } from 'next/server';
import { unsubscribeNewsletterByToken } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const token = (req.nextUrl.searchParams.get('token') || '').trim();
  const { siteUrl } = getLegalConfig();

  let ok = false;
  if (token) {
    try {
      ok = await unsubscribeNewsletterByToken(token);
    } catch {
      ok = false;
    }
  }

  const title = ok ? 'Suscripción cancelada' : 'Enlace inválido o vencido';
  const bodyText = ok
    ? 'Te dimos de baja de los avisos de nuevas rifas en nicodograu.cl. Ya no recibirás estos correos.'
    : 'No pudimos encontrar esa suscripción o ya fue cancelada anteriormente.';

  const html = `<!DOCTYPE html>
<html lang="es-CL">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} · nicodograu.cl</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#06070A;color:#E2E8F0;font-family:Arial,Helvetica,sans-serif;padding:24px;">
  <div style="max-width:440px;width:100%;background:#0C1018;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:28px;text-align:center;">
    <img src="${siteUrl}/images/brand/logo-nicodograu.png" alt="Nico Dograu" width="110" style="display:block;margin:0 auto 16px;" />
    <h1 style="margin:0 0 10px;font-size:22px;color:#FFFFFF;">${title}</h1>
    <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#94A3B8;">${bodyText}</p>
    <a href="${siteUrl}" style="display:inline-block;padding:12px 24px;border-radius:12px;background:#FF5A1F;color:#FFFFFF;font-weight:bold;font-size:13px;text-decoration:none;">
      Volver a nicodograu.cl
    </a>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: ok ? 200 : 400,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
