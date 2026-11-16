import type { Metadata } from 'next';
import { Home } from '@/components/Home';
import { JsonLd } from '@/components/seo/JsonLd';
import { Sito } from '@/components/Sito';
import { metadatiPagina } from '@/lib/metadati';

export const metadata: Metadata = metadatiPagina({ lingua: 'en', percorsi: { it: '/', en: '/en/' } });

export default function Pagina() {
  return (
    <>
      <JsonLd lingua="en" />
      <Sito lingua="en">
        <Home />
      </Sito>
    </>
  );
}
