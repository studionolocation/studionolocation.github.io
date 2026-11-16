import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { testi } from '@/lib/contenuti';
import { VIEWPORT_SITO } from '@/lib/metadati';
import './globals.css';

const geist = Geist({ subsets: ['latin'], display: 'swap', variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-geist-mono' });

export const metadata: Metadata = {
  title: `${testi.nonTrovata.titolo.it} · Nolocation Studio`,
  robots: { index: false },
};
export const viewport: Viewport = VIEWPORT_SITO;

// 404 comune ai due layout radice (flag globalNotFound): non conosce la lingua, quindi le mostra entrambe.
export default function NonTrovata() {
  const { titolo, testo, torna } = testi.nonTrovata;
  return (
    <html lang="it" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <main className="flex min-h-svh flex-col justify-center gap-[22px] px-margine">
          <p className="m-0 font-mono text-[11px] text-accento-testo">404</p>
          <h1 className="m-0 text-[clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-.04em]">{titolo.it}</h1>
          <p className="m-0 max-w-[520px] text-[16px] leading-[1.6] text-corpo">{testo.it}</p>
          <p lang="en" className="m-0 max-w-[520px] text-[16px] leading-[1.6] text-etichetta">
            {titolo.en}. {testo.en}
          </p>
          <p className="m-0 flex flex-wrap gap-[10px]">
            <a href="/" className="inline-flex items-center rounded-[3px] bg-accento px-[26px] py-[15px] text-[14px] font-semibold text-testo">
              {torna.it}
            </a>
            <a href="/en/" lang="en" className="inline-flex items-center rounded-[3px] border border-solid border-bordo px-[26px] py-[15px] text-[14px]">
              {torna.en}
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
