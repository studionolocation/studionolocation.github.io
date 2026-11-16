import type { MetadataRoute } from 'next';
import { config } from '@/lib/sito';

export const dynamic = 'force-static';

// Solo le due home: le pagine privacy sono in bozza e fuori dall'indice. Senza dominio, sitemap vuota.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!config.url) return [];
  const u = (p: string) => `${config.url}${p}`;
  const lingue = { languages: { it: u('/'), en: u('/en/') } };
  return [
    { url: u('/'), alternates: lingue },
    { url: u('/en/'), alternates: lingue },
  ];
}
