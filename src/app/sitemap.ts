import type { MetadataRoute } from 'next';
import { listRaffles } from '@/lib/db';
import { getLegalConfig } from '@/lib/legal';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl } = getLegalConfig();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${siteUrl}/verificar`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/bases`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${siteUrl}/privacidad`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  try {
    const raffles = await listRaffles(false);
    const raffleRoutes: MetadataRoute.Sitemap = raffles.flatMap((r) => [
      {
        url: `${siteUrl}/rifa/${r.slug}`,
        lastModified: new Date(r.createdAt),
        changeFrequency: 'hourly',
        priority: 0.9,
      },
      {
        url: `${siteUrl}/sorteo/${r.slug}`,
        lastModified: new Date(r.drawnAt || r.createdAt),
        changeFrequency: 'daily',
        priority: 0.7,
      },
    ]);
    return [...staticRoutes, ...raffleRoutes];
  } catch {
    return staticRoutes;
  }
}
