import type { Metadata } from 'next';
import { ContenutoPrivacy } from '@/components/ContenutoPrivacy';
import { Sito } from '@/components/Sito';
import { privacy } from '@/lib/contenuti';
import { metadatiPagina } from '@/lib/metadati';

const TITOLO = { it: `${privacy.titolo.it} · Nolocation Studio`, en: `${privacy.titolo.en} · Nolocation Studio` };
const PERCORSI = { it: '/privacy/', en: '/en/privacy/' };

export const metadata: Metadata = metadatiPagina({ lingua: 'en', percorsi: PERCORSI, titolo: TITOLO, indicizza: false });

export default function Pagina() {
  return (
    <Sito lingua="en" titolo={TITOLO} percorsi={PERCORSI} ancore={{ it: '/', en: '/en/' }}>
      <ContenutoPrivacy />
    </Sito>
  );
}
