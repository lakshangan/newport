import type { MetadataRoute } from 'next';
import { CASE_STUDIES } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    ...CASE_STUDIES.map(({ slug }) => ({ url: `${SITE_URL}/projects/${slug}`, priority: 0.8 })),
  ];
}
