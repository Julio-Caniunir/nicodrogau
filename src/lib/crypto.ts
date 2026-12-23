import crypto from 'node:crypto';

export function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

export function hmacSha256Hex(key: string, message: string): string {
  return crypto.createHmac('sha256', key).update(message, 'utf8').digest('hex');
}

export function generateServerSeed(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function generateOrderCode(): string {
  const bytes = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ND-${bytes}`;
}

export function formatTicketNumber(index: number, padding: number): string {
  return String(index).padStart(padding, '0');
}

export function maskParticipantName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Participante';
  return parts
    .map((part) => {
      if (part.length <= 2) return `${part[0]}*`;
      return `${part.slice(0, 2)}${'*'.repeat(Math.min(4, part.length - 2))}`;
    })
    .join(' ');
}

export function maskPhoneOrRut(phone: string, rut?: string | null): string {
  const parts: string[] = [];

  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length >= 4) {
    parts.push(`Tel ***${phoneDigits.slice(-4)}`);
  }

  const rutClean = (rut || '').replace(/[^0-9kK]/g, '').toUpperCase();
  if (rutClean.length >= 4) {
    const last4 = rutClean.slice(-4);
    parts.push(`RUT ***${last4.slice(0, 3)}-${last4.slice(3)}`);
  }

  return parts.length > 0 ? parts.join(' · ') : 'Verificado';
}

/**
 * Calcula un ganador deterministico a partir de serverSeed + externalSeed sobre un arreglo ordenado de numeros confirmados.
 * Cualquier usuario puede auditarlo: index = parseInt(HMAC_SHA256(serverSeed, externalSeed).slice(0, 12), 16) % eligibleNumbers.length
 */
export function computeProvablyFairIndex(
  serverSeed: string,
  externalSeed: string,
  eligibleCount: number
): { hmacHex: string; index: number } {
  if (eligibleCount <= 0) {
    throw new Error('No hay tickets confirmados elegibles para el sorteo.');
  }
  const hmacHex = hmacSha256Hex(serverSeed, externalSeed);
  const sliceInt = parseInt(hmacHex.slice(0, 12), 16);
  const index = sliceInt % eligibleCount;
  return { hmacHex, index };
}
