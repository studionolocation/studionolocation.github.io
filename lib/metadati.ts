import type { Metadata } from 'next';
import type { Bilingue, Lingua } from '@/content/tipi';
import { testi } from '@/lib/contenuti';
import { config } from '@/lib/sito';

interface Opzioni {
  lingua: Lingua;
  percorsi: Record<Lingua, string>;
  titolo?: Bilingue;
  descrizione?: Bilingue;
  indicizza?: boolean;
  /** Dominio: di default quello configurato; i test lo passano esplicito. */
  url?: string;
}

export const VIEWPORT_SITO = { themeColor: '#262425', colorScheme: 'dark' as const };

// Metadati per pagina (spec §2.8). Senza dominio niente URL assoluti: meglio nessun canonical che un
// dominio inventato, e l'immagine Open Graph ha bisogno di un URL assoluto.
export function metadatiPagina({
  lingua, percorsi, titolo = testi.meta.titolo, descrizione = testi.meta.descrizione, indicizza = true, url = config.url,
}: Opzioni): Metadata {
  const base: Metadata = {
    title: titolo[lingua],
    description: descrizione[lingua],
    robots: indicizza ? { index: true, follow: true } : { index: false, follow: true },
  };
  if (!url) return base;
  const locale = lingua === 'it' ? 'it_IT' : 'en_GB';
  return {
    ...base,
    metadataBase: new URL(url),
    alternates: { canonical: percorsi[lingua], languages: { it: percorsi.it, en: percorsi.en, 'x-default': percorsi.it } },
    openGraph: {
      type: 'website',
      siteName: 'Nolocation Studio',
      locale,
      alternateLocale: lingua === 'it' ? 'en_GB' : 'it_IT',
      url: percorsi[lingua],
      title: titolo[lingua],
      description: descrizione[lingua],
      images: [{ url: '/og.jpg', width: 1200, height: 630, alt: testi.hero.alt[lingua] }],
    },
    twitter: { card: 'summary_large_image', title: titolo[lingua], description: descrizione[lingua], images: ['/og.jpg'] },
  };
}
