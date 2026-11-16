'use client';

import { sito, testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useConsenso } from '@/lib/usaConsenso';
import { Marchio } from '@/components/ui/Marchio';

// Strade stilizzate al posto della mappa (spec §2.10): nessuna richiesta a Google finché non si clicca.
function Strade() {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <g fill="none" strokeLinecap="round">
        <g stroke="#332f32" strokeWidth="4">
          <path d="M-20 40 L620 90" /><path d="M-20 150 L620 185" /><path d="M-20 290 L620 310" />
          <path d="M60 -20 L100 440" /><path d="M200 -20 L225 440" /><path d="M370 -20 L410 440" /><path d="M520 -20 L565 440" />
        </g>
        <g stroke="#3c393b" strokeWidth="9">
          <path d="M-20 225 L620 250" /><path d="M300 -20 L318 440" />
        </g>
        <path d="M-40 430 L640 10" stroke="#3c393b" strokeWidth="14" />
      </g>
    </svg>
  );
}

export function AnteprimaMappa() {
  const { t } = useLingua();
  const m = testi.contatti.mappa;
  const [consentito, consenti] = useConsenso('google');

  return (
    <div
      data-mappa=""
      className="relative min-h-[420px] overflow-hidden border-r border-r-filetto tablet:min-h-[300px] tablet:border-r-0 tablet:border-b tablet:border-b-filetto"
    >
      {consentito ? (
        <>
          <iframe
            src={sito.mappa.embed}
            title={t(m.titoloIframe)}
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full border-0"
            style={{ filter: 'grayscale(100%) invert(93%) contrast(1.02) brightness(.9)' }}
          />
          <div className="absolute inset-0 bg-[rgba(38,36,37,.3)]" />
          <a href={sito.mappa.ricerca} target="_blank" rel="noopener noreferrer" aria-label={t(m.apri)} className="absolute inset-0" />
        </>
      ) : (
        <>
          <Strade />
          <Marchio className="absolute top-1/2 left-1/2 h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 fill-accento" />
          <div className="absolute top-0 left-0 flex flex-col items-start gap-[10px] p-[22px]">
            <button
              type="button"
              onClick={consenti}
              className="cursor-pointer rounded-[3px] border-0 bg-accento px-[17px] py-[9px] text-[13px] font-semibold text-testo [transition:background_.2s_ease] hover:bg-accento-hover telefono:min-h-[44px]"
            >
              {t(m.mostra)}
            </button>
            <a href={sito.mappa.ricerca} target="_blank" rel="noopener noreferrer" className="text-[13px] text-accento-testo">
              {t(m.apri)}
            </a>
            <span className="font-mono text-[10.5px] text-etichetta">{t(m.avviso)}</span>
          </div>
        </>
      )}
      <div className="pointer-events-none absolute bottom-[22px] left-[22px] bg-fondo px-[15px] py-[10px] font-mono text-[11px] text-testo">
        {t(m.indirizzo)}
      </div>
    </div>
  );
}
