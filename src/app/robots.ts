import type { MetadataRoute } from 'next';
import { getLegalConfig } from '@/lib/legal';

const PUBLIC_ALLOW = ['/', '/rifa/', '/sorteo/', '/verificar', '/bases', '/privacidad', '/llms.txt'];
const PRIVATE_DISALLOW = ['/admin', '/api/', '/pedido/', '/mis-tickets', '/ingresar', '/recuperar', '/verificar-correo', '/stickers-showroom'];

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = getLegalConfig();
  return {
    rules: [
      {
        userAgent: '*',
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: [
          'OAI-SearchBot',
          'GPTBot',
          'ChatGPT-User',
          'ClaudeBot',
          'PerplexityBot',
          'Google-Extended',
        ],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
