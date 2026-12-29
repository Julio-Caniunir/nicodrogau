export interface LegalConfig {
  brandName: string;
  domain: string;
  siteUrl: string;
  organizerName: string;
  organizerRut: string;
  legalRepresentative: string;
  legalAddress: string;
  contactEmail: string;
  whatsappNumber: string;
  forceMajeureRefundPct: number;
}

export interface SocialLinkItem {
  id: 'instagram' | 'facebook' | 'tiktok';
  name: string;
  handle: string;
  url: string;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@nico_dograu',
    url: 'https://www.instagram.com/nico_dograu/',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'nicolascav92',
    url: 'https://www.facebook.com/nicolascav92',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@nico_dograu10',
    url: 'https://www.tiktok.com/@nico_dograu10',
  },
];

export function getLegalConfig(): LegalConfig {
  return {
    brandName: 'Nico Dograu',
    domain: 'nicodograu.cl',
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || 'https://nicodograu.cl').replace(/\/+$/, ''),
    organizerName: process.env.NEXT_PUBLIC_LEGAL_ORGANIZER || 'Nico Dograu (Organizador Oficial)',
    organizerRut: process.env.NEXT_PUBLIC_LEGAL_RUT || 'Por confirmar en .env (RUT Organizador)',
    legalRepresentative:
      process.env.NEXT_PUBLIC_LEGAL_REPRESENTATIVE || 'Nicolás Dograu',
    legalAddress:
      process.env.NEXT_PUBLIC_LEGAL_ADDRESS || 'Santiago, Región Metropolitana, Chile',
    contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'contacto@nicodograu.cl',
    whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/[^0-9]/g, ''),
    forceMajeureRefundPct: 90,
  };
}

export function buildWhatsAppSupportLink(options?: {
  orderCode?: string;
  raffleTitle?: string;
  customMessage?: string;
}): string | null {
  const cleanPhone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/[^0-9]/g, '');
  if (cleanPhone.length < 8) return null;

  const emoji = {
    ticket: String.fromCodePoint(0x1f39f) + String.fromCodePoint(0xfe0f),
    wave: String.fromCodePoint(0x1f44b),
    receipt: String.fromCodePoint(0x1f9fe),
    sparkles: String.fromCodePoint(0x2728),
  };

  let text = `${emoji.wave} Hola equipo de nicodograu.cl, tengo una consulta sobre los sorteos y stickers digitales.`;

  if (options?.customMessage) {
    text = options.customMessage;
  } else if (options?.orderCode) {
    text = `${emoji.receipt} Hola, necesito ayuda con mi pedido ${options.orderCode}${
      options.raffleTitle ? ` (${emoji.ticket} ${options.raffleTitle})` : ''
    } en nicodograu.cl.`;
  } else if (options?.raffleTitle) {
    text = `${emoji.sparkles} Hola, tengo una consulta sobre el sorteo "${options.raffleTitle}" en nicodograu.cl.`;
  }

  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
}
