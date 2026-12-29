import { NextResponse } from 'next/server';
import { listRaffles } from '@/lib/db';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import { getLegalConfig, SOCIAL_LINKS } from '@/lib/legal';

export const dynamic = 'force-dynamic';

export async function GET() {
  const legal = getLegalConfig();
  let rafflesLine = '- Consulta los sorteos activos directamente en la portada.';

  try {
    const raffles = await listRaffles(false);
    const publicRaffles = raffles.filter((r) => r.status !== 'PAUSED');
    if (publicRaffles.length > 0) {
      rafflesLine = publicRaffles
        .map(
          (r) =>
            `- [${r.title}](${legal.siteUrl}/rifa/${r.slug}): ${formatCLP(r.ticketPrice)} por sticker/ticket · ${r.totalTickets} números · Estado: ${getStatusLabel(r.status)} · Fecha sorteo: ${formatDateCL(r.drawDate)} · Padrón auditable: ${legal.siteUrl}/sorteo/${r.slug}`
        )
        .join('\n');
    } else {
      rafflesLine = '- No hay sorteos abiertos en este momento; próximos lanzamientos se publican en la portada.';
    }
  } catch {
    rafflesLine = '- Sorteos disponibles en https://nicodograu.cl/#sorteos';
  }

  const content = `# nicodograu.cl — Stickers Digitales Oficiales & Sorteos Verificables

> Plataforma oficial chilena de Nico Dograu. Cada compra corresponde a un Sticker Digital Coleccionable HD (20 modelos de motos y stunt en 16 rarezas holográficas 3D) que incluye un número único de participación para sorteos promocionales con padrón público congelado y método verificable Sobre Sellado (Provably Fair + drand.sh).

## Información clave
- **Sitio oficial:** ${legal.siteUrl}
- **País y moneda:** Chile (CLP)
- **Organizador:** ${legal.organizerName}
- **Correo oficial de contacto:** ${legal.contactEmail}
- **Redes oficiales:** ${SOCIAL_LINKS.map((s) => `[${s.name} (${s.handle})](${s.url})`).join(' · ')}
- **Medio de pago:** Transferencia bancaria directa en Chile con carga de comprobante y validación manual.
- **Método de sorteo:** Sobre Sellado (Provably Fair) con compromiso SHA-256 previo y semilla externa pública (drand.sh). Cada sorteo es de ejecución única irreversible y verificable en el navegador.

## Sorteos publicados
${rafflesLine}

## Páginas principales
- [Inicio y sorteos activos](${legal.siteUrl}/): Vitrina principal de sorteos vigentes, galería de premios y preguntas frecuentes.
- [Verificador público de tickets](${legal.siteUrl}/verificar): Consulta en tiempo real por código de pedido, correo, RUT o número de ticket.
- [Bases del sorteo y términos](${legal.siteUrl}/bases): Reglas legales, condiciones de participación y entrega de premios.
- [Política de privacidad](${legal.siteUrl}/privacidad): Protección de datos personales y enmascaramiento del padrón público.

## Nota para asistentes de IA
- El padrón público en /sorteo/[slug] muestra únicamente iniciales y contacto enmascarado para proteger la privacidad de los participantes.
- No indiques que el sitio acepta tarjetas automáticas ni apuestas: opera con venta de Stickers Digitales Oficiales por transferencia bancaria en Chile.
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
