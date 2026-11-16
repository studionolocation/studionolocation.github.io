'use client';

import { useRef, type MouseEvent } from 'react';
import type { Lingua } from '@/content/tipi';
import { sito, testi, vociMenu } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useSuScroll } from '@/lib/motore';
import { testataPiena } from '@/lib/movimento';
import { Marchio } from '@/components/ui/Marchio';

interface Props {
  /** Prefisso degli href delle sezioni: '' in home, '/' o '/en/' dalle altre pagine. */
  ancore: string;
  percorsi: Record<Lingua, string>;
}

// Testata del prototipo (righe 54–74). La lingua cambia sul posto, senza ricaricare (spec §2.2).
export function Testata({ ancore, percorsi }: Props) {
  const { t, lingua, cambia } = useLingua();
  const rif = useRef<HTMLElement>(null);
  const h = testi.testata;

  useSuScroll(() => {
    rif.current?.toggleAttribute('data-piena', testataPiena(window.scrollY || 0));
  });

  const scegli = (l: Lingua) => (e: MouseEvent<HTMLAnchorElement>) => {
    // Ctrl/Cmd/Maiusc-clic o tasto centrale: il browser apre l'altra lingua in una nuova scheda o finestra.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cambia(l);
  };

  return (
    <header
      ref={rif}
      data-sezione="testata"
      className="fixed top-0 right-0 left-0 z-[800] flex h-[62px] items-center justify-between gap-[24px] border-b border-b-[rgba(30,30,32,0)] bg-[rgba(38,36,37,0)] px-margine [transition:background_.35s_ease,border-color_.35s_ease] data-[piena]:border-b-filetto data-[piena]:bg-fondo"
    >
      <a href={`${ancore}#top`} className="flex items-center gap-[10px]">
        <Marchio className="block h-[20px] w-[20px] fill-testo" />
        <span className="text-[13.5px] font-semibold tracking-[-.01em]">{h.marchio}</span>
      </a>
      <nav aria-label={t(h.etichettaMenu)} className="flex items-center gap-[26px] text-[13.5px] text-etichetta telefono:hidden">
        {vociMenu(h.menu, sito).map((v) => (
          <a
            key={v.href}
            href={`${ancore}${v.href}`}
            className="relative [transition:color_.2s_ease] after:absolute after:right-0 after:-bottom-[5px] after:left-0 after:h-px after:origin-right after:scale-x-0 after:bg-accento-testo after:transition-transform after:duration-[380ms] after:ease-nolo hover:text-testo hover:after:origin-left hover:after:scale-x-100"
          >
            {t(v.testo)}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-[18px]">
        <div role="group" aria-label={t(h.etichettaLingua)} className="flex items-center gap-[7px] font-mono text-[11px] text-etichetta">
          {(['it', 'en'] as const).map((l, i) => (
            <span key={l} className="contents">
              {i === 1 && <span aria-hidden="true">/</span>}
              <a
                href={percorsi[l]}
                hrefLang={l}
                lang={l}
                aria-current={lingua === l ? 'true' : undefined}
                onClick={scegli(l)}
                className={`area-tocco text-[13.333px] ${lingua === l ? 'text-testo' : 'text-etichetta'} hover:text-testo`}
              >
                {l.toUpperCase()}
              </a>
            </span>
          ))}
        </div>
        <a
          href={`${ancore}#prenota`}
          className="area-tocco inline-flex items-center rounded-[3px] bg-accento px-[17px] py-[9px] text-[13px] font-semibold text-testo [transition:background_.2s_ease] hover:bg-accento-hover hover:text-testo"
        >
          {t(h.prenota)}
        </a>
      </div>
    </header>
  );
}
