import { Geist, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import type { Lingua } from '@/content/tipi';
import { SCRIPT_AVVIO } from '@/lib/avvio';

// Font ospitati dal sito (spec §2.9): nessuna richiesta a Google Fonts in produzione.
const geist = Geist({ subsets: ['latin'], display: 'swap', variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-geist-mono' });

// <html> e <body> condivisi dai due layout radice: cambia solo la lingua.
// suppressHydrationWarning: lo script di avvio aggiunge data-js e data-movimento prima di React.
export function Documento({ lingua, children }: { lingua: Lingua; children: ReactNode }) {
  return (
    <html lang={lingua} className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_AVVIO }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
