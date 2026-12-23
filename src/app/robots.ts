import type { MetadataRoute } from 'next';
import { getLegalConfig } from '@/lib/legal';

export default function robots(): MetadataRoute.Robots {
  const { siteUrl } = getLegalConfig();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/rifa/', '/sorteo/', '/verificar', '/bases', '/privacidad'],
        disallow: ['/admin', '/api/', '/pedido/', '/mis-tickets', '/ingresar', '/stickers-showroom'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
