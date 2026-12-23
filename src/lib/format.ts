export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateCL(isoDate: string | null): string {
  if (!isoDate) return 'Por definir';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Por definir';

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map = new Map(parts.map((p) => [p.type, p.value]));
  const day = map.get('day') || '01';
  const month = map.get('month') || '01';
  const year = map.get('year') || '2026';
  const hour = map.get('hour') === '24' ? '00' : map.get('hour') || '00';
  const minute = map.get('minute') || '00';

  return `${day}-${month}-${year} · ${hour}:${minute}`;
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    DRAFT: 'Borrador',
    ACTIVE: 'Activa',
    PAUSED: 'Pausada',
    CLOSED: 'Ventas Cerradas',
    DRAWN: 'Sorteada',
    AWAITING_PROOF: 'Esperando Comprobante',
    PENDING_REVIEW: 'Por Confirmar',
    CONFIRMED: 'Confirmado',
    REJECTED: 'Rechazado',
    EXPIRED: 'Expirado',
    RESERVED: 'Reservado',
  };
  return map[status] || status;
}

export function getDrawMethodLabel(method: string): string {
  const map: Record<string, string> = {
    PROVABLY_FAIR: 'Sorteo Verificable (Sobre Sellado + Dato Externo)',
    OFFICIAL_LOTTERY: 'Sorteo con Lotería Oficial (Polla / Lotería)',
    LIVE_LOCK: 'Tómbola Web Única en Vivo (1 Solo Clic)',
  };
  return map[method] || method;
}
