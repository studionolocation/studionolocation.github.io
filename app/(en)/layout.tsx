import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Documento } from '@/components/Documento';
import { VIEWPORT_SITO } from '@/lib/metadati';
import { testi } from '@/lib/contenuti';
import '../globals.css';

export const metadata: Metadata = { title: testi.meta.titolo.en, description: testi.meta.descrizione.en };
export const viewport: Viewport = VIEWPORT_SITO;

export default function Layout({ children }: { children: ReactNode }) {
  return <Documento lingua="en">{children}</Documento>;
}
