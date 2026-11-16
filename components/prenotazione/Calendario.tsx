'use client';

import { etichettaGiorno, grigliaMese, puoTornareIndietro, type Mese } from '@/lib/calendario';
import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';

interface Props {
  oggi: Date | null; // null nell'HTML statico: il calendario si riempie nel browser
  mese: Mese | null;
  scelta: string | null;
  /** Giorni non passati ma senza più orari (oggi, a sera). */
  chiusi?: string[];
  onScegli: (data: string) => void;
  onMese: (delta: number) => void;
}

const FRECCIA =
  'area-tocco h-[34px] w-[34px] cursor-pointer rounded-[2px] border border-solid border-bordo bg-transparent text-[14px] text-corpo [transition:border-color_.2s_ease,color_.2s_ease] enabled:hover:border-accento enabled:hover:text-accento-testo disabled:cursor-default disabled:opacity-35';

// Calendario del prototipo (righe 465–473 e initCalendar.render): settimana dal lunedì, giorni passati
// spenti. La freccia indietro si spegne sul mese corrente: tornare a mesi passati non serve a nessuno.
export function Calendario({ oggi, mese, scelta, chiusi = [], onScegli, onMese }: Props) {
  const { t, te, lingua } = useLingua();
  const p = testi.prenotazione;
  const griglia = mese && oggi ? grigliaMese(mese, oggi) : null;
  const etichetta = mese ? `${te(p.mesi)[mese.mese]} ${mese.anno}` : '—';

  return (
    <>
      <div className="mb-[22px] flex items-center justify-between">
        <button
          type="button"
          aria-label={t(p.mesePrecedente)}
          disabled={!mese || !oggi || !puoTornareIndietro(mese, oggi)}
          onClick={() => onMese(-1)}
          className={FRECCIA}
        >
          ‹
        </button>
        <div data-mese="" aria-live="polite" className="text-[16px] font-semibold tracking-[-.02em]">
          {etichetta}
        </div>
        <button type="button" aria-label={t(p.meseSuccessivo)} disabled={!mese} onClick={() => onMese(1)} className={FRECCIA}>
          ›
        </button>
      </div>
      <div aria-hidden="true" className="mb-[8px] grid grid-cols-7 gap-[5px] text-center font-mono text-[10px] text-etichetta">
        {te(p.settimana).map((g, i) => <span key={i}>{g}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-[5px]">
        {griglia && Array.from({ length: griglia.vuoti }, (_, i) => <span key={`vuoto-${i}`} />)}
        {griglia?.giorni.map((g) => {
          const scelto = g.data === scelta;
          const chiuso = !g.passato && chiusi.includes(g.data);
          const spento = g.passato || chiuso;
          const stato = scelto
            ? 'border-accento bg-accento text-testo cursor-pointer'
            : spento
              ? 'border-transparent bg-transparent text-spento cursor-default'
              : 'border-transparent bg-transparent text-corpo cursor-pointer hover:border-hover-giorno';
          const nota = g.passato ? `, ${t(p.giornoPassato)}` : chiuso ? `, ${t(p.giornoEsaurito)}` : '';
          return (
            <button
              key={g.data}
              type="button"
              data-giorno={g.data}
              disabled={spento}
              aria-pressed={scelto}
              aria-label={`${etichettaGiorno(g.data, lingua)}${nota}`}
              onClick={() => onScegli(g.data)}
              className={`flex aspect-square items-center justify-center rounded-[2px] border border-solid text-[13.5px] [transition:all_.18s_ease] ${stato}`}
            >
              {g.giorno}
            </button>
          );
        })}
      </div>
    </>
  );
}
