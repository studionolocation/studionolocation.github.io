'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Bilingue, Lingua } from '@/content/tipi';
import { sito, testi } from '@/lib/contenuti';
import { LinguaProvider } from '@/lib/lingua';
import { testo } from '@/lib/testo';
import { Grana } from '@/components/sfondo/Grana';
import { SfondoOnde } from '@/components/sfondo/SfondoOnde';
import { PieDiPagina } from '@/components/sezioni/PieDiPagina';
import { Testata } from '@/components/sezioni/Testata';

interface Props {
  lingua: Lingua;
  /** Titolo del documento dopo il cambio lingua (default: quello della home). */
  titolo?: Bilingue;
  /** Pagine diverse dalla home (privacy): percorsi della lingua e prefisso delle ancore. */
  percorsi?: Record<Lingua, string>;
  ancore?: Record<Lingua, string>;
  children?: ReactNode;
}

const HOME = { it: '/', en: '/en/' } as const;

// Guscio del sito: lingua sul posto (spec §2.2), fondo animato, grana, testata e piè di pagina.
export function Sito({ lingua: iniziale, titolo = testi.meta.titolo, percorsi = HOME, ancore = { it: '', en: '' }, children }: Props) {
  const [lingua, setLingua] = useState<Lingua>(iniziale);

  const cambia = useCallback(
    (l: Lingua) => {
      setLingua(l);
      document.documentElement.lang = l;
      document.title = testo(titolo, l);
      window.history.replaceState(window.history.state, '', percorsi[l] + window.location.hash);
    },
    [percorsi, titolo],
  );

  // Indietro e Avanti: la lingua segue di nuovo l'indirizzo. Il cambio sul posto riscrive solo la voce
  // corrente della cronologia, quindi tornando a una voce precedente l'URL e la pagina non coincidevano.
  useEffect(() => {
    const allinea = () => {
      const l = (Object.keys(percorsi) as Lingua[]).find((k) => window.location.pathname === percorsi[k]);
      if (!l) return;
      setLingua(l);
      document.documentElement.lang = l;
      document.title = testo(titolo, l);
    };
    window.addEventListener('popstate', allinea);
    return () => window.removeEventListener('popstate', allinea);
  }, [percorsi, titolo]);

  return (
    <LinguaProvider value={{ lingua, cambia }}>
      <a href="#contenuto" className="salta">{testo(testi.salta, lingua)}</a>
      <div className="relative w-full bg-fondo">
        {sito.sfondo === 'onde' && <SfondoOnde />}
        {sito.grana && <Grana />}
        <div className="relative z-[1]">
          <Testata ancore={ancore[lingua]} percorsi={percorsi} />
          <main id="contenuto">{children}</main>
          <PieDiPagina />
        </div>
      </div>
    </LinguaProvider>
  );
}
