import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Documento } from '@/components/Documento';
import { VIEWPORT_SITO } from '@/lib/metadati';
import { testi } from '@/lib/contenuti';
import '../globals.css';

// I metadati veri li dà ogni pagina (metadatiPagina); qui solo il ripiego e il colore della barra.
export const metadata: Metadata = { title: testi.meta.titolo.it, description: testi.meta.descrizione.it };
export const viewport: Viewport = VIEWPORT_SITO;

export default function Layout({ children }: { children: ReactNode }) {
  return <Documento lingua="it">{children}</Documento>;
}
