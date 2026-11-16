import type { Metadata } from 'next';
import { ContenutoPrivacy } from '@/components/ContenutoPrivacy';
import { Sito } from '@/components/Sito';
import { privacy } from '@/lib/contenuti';
import { metadatiPagina } from '@/lib/metadati';

const TITOLO = { it: `${privacy.titolo.it} · Nolocation Studio`, en: `${privacy.titolo.en} · Nolocation Studio` };
const PERCORSI = { it: '/privacy/', en: '/en/privacy/' };

// Bozza non ancora verificata: fuori dall'indice finché lo studio non la completa (checklist di lancio).
export const metadata: Metadata = metadatiPagina({ lingua: 'it', percorsi: PERCORSI, titolo: TITOLO, indicizza: false });

export default function Pagina() {
  return (
    <Sito lingua="it" titolo={TITOLO} percorsi={PERCORSI} ancore={{ it: '/', en: '/en/' }}>
      <ContenutoPrivacy />
    </Sito>
  );
}
