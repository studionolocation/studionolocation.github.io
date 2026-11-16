import type { MetadataRoute } from 'next';
import { config } from '@/lib/sito';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(config.url ? { sitemap: `${config.url}/sitemap.xml` } : {}),
  };
}
