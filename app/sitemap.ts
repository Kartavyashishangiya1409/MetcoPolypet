import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/content/site';

// Static export: write sitemap.xml at build time.
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  // `trailingSlash: true` serves these pages from folder indexes; match the canonical URLs.
  return [
    { url: `${absoluteUrl('/')}/`, lastModified, changeFrequency: 'monthly', priority: 1 },
    {
      url: `${absoluteUrl('/products')}/`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    { url: `${absoluteUrl('/about')}/`, lastModified, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${absoluteUrl('/contact')}/`, lastModified, changeFrequency: 'yearly', priority: 0.7 },
  ];
}
