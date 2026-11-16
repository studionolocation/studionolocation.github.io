'use client';

import { useRef } from 'react';
import { sito, testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useMovimento, useSuScroll } from '@/lib/motore';
import { parallasseHero } from '@/lib/movimento';
import { Immagine } from '@/components/ui/Immagine';
import { Marchio } from '@/components/ui/Marchio';
import { Rivela } from '@/components/ui/Rivela';

// Hero del prototipo (righe 76–101). Sopra i 620 px resta content-box come nel prototipo
// (altezza = finestra + 150 px); sotto passa a border-box perché nome e pulsanti stiano
// nella prima schermata del telefono e del browser di Instagram (spec §2.11).
export function Hero() {
  const { t } = useLingua();
  const h = testi.hero;
  const movimento = useMovimento();
  const foto = useRef<HTMLDivElement>(null);

  // L'apertura (foto che rientra da una scala più ampia, marchio che ruota in posizione, titolo e
  // pulsanti) è tutta in CSS, in globals.css: parte col primo disegno, senza aspettare l'idratazione.
  useSuScroll(() => {
    const v = parallasseHero(window.scrollY || 0, window.innerHeight);
    if (v !== null && foto.current) foto.current.style.transform = `translate3d(0,${v}px,0)`;
  }, movimento);

  return (
    <section
      id="top"
      data-sezione="hero"
      className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-margine pt-[120px] pb-[30px] telefono:box-border"
    >
      <div ref={foto} data-hero-foto="" className="absolute top-[-4%] right-0 bottom-0 left-0 z-0 will-change-transform">
        <Immagine chiave={h.foto} alt={t(h.alt)} sizes="100vw" priorita className="h-[104%] w-full object-cover opacity-50" />
      </div>
      <div
        className="absolute inset-0 z-[1]"
        style={{ background: 'linear-gradient(to top, #262425 3%, rgba(38,36,37,.55) 55%, rgba(38,36,37,.7) 100%)' }}
      />

      <div className="relative z-[3] mx-auto w-full max-w-[1440px]">
        <Rivela
          tipo="su"
          as="h1"
          className="m-0 text-[length:clamp(58px,14vw,228px)] leading-[.84] font-bold tracking-[-.055em] max-[360px]:text-[length:15.5vw]"
        >
          <span className="block">{h.riga1}</span>
          <span className="flex items-center gap-[clamp(12px,2.2vw,34px)]">
            <span>{h.riga2}</span>
            <Marchio
              data-hero-marchio=""
              className="block h-[clamp(34px,6.4vw,104px)] w-[clamp(34px,6.4vw,104px)] shrink-0 fill-accento"
            />
          </span>
        </Rivela>

        <div className="mt-[clamp(28px,4vw,52px)] grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-[48px] gap-y-[28px] border-t border-t-filetto pt-[24px] tablet:grid-cols-[minmax(0,1fr)]">
          <Rivela tipo="dissolvenza" as="p" className="m-0 max-w-[520px] text-[length:clamp(15.5px,1.25vw,18.5px)] leading-[1.55] text-corpo [text-wrap:pretty]">
            {t(h.testo)}
          </Rivela>
          <Rivela tipo="dissolvenza" className="flex flex-wrap gap-[10px]">
            <a
              href="#prenota"
              className="inline-flex items-center rounded-[3px] bg-accento px-[26px] py-[15px] text-[14px] font-semibold text-testo [transition:background_.2s_ease] hover:bg-accento-hover hover:text-testo"
            >
              {t(h.prenota)}
            </a>
            {sito.suono.visibile && (
              <a
                href="#suono"
                className="inline-flex items-center rounded-[3px] border border-solid border-bordo px-[26px] py-[15px] text-[14px] [transition:border-color_.2s_ease,background_.2s_ease] hover:border-etichetta"
              >
                {t(h.ascolta)}
              </a>
            )}
          </Rivela>
        </div>

        <div className="mt-[22px] font-mono text-[11px] text-etichetta">{t(h.riga)}</div>
      </div>
    </section>
  );
}
