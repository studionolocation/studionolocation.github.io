import type { Lingua } from '@/content/tipi';
import { sito, testi } from '@/lib/contenuti';
import { config } from '@/lib/sito';

// Dati strutturati (spec §2.8): LocalBusiness con indirizzo e contatti. Niente prezzi e niente orari
// di apertura: si lavora su appuntamento.
export function JsonLd({ lingua }: { lingua: Lingua }) {
  const dati = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: sito.nome,
    description: testi.meta.descrizione[lingua],
    email: sito.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: sito.indirizzo.via,
      addressLocality: sito.indirizzo.citta,
      addressCountry: sito.indirizzo.paese,
    },
    sameAs: [sito.instagram.url],
    ...(config.url ? { url: `${config.url}${lingua === 'en' ? '/en/' : '/'}`, image: `${config.url}/og.jpg` } : {}),
    ...(config.whatsapp ? { telephone: `+${config.whatsapp}` } : {}),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dati).replace(/</g, '\\u003c') }}
    />
  );
}
