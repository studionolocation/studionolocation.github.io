'use client';

import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';

interface Props { orari: string[]; scelta: string | null; attivo: boolean; onScegli: (ora: string) => void }

// Orari (righe 474–477). Finché manca il giorno sono spenti; inert li toglie anche a tastiera e
// lettori di schermo, non solo al mouse come pointer-events nel prototipo.
export function Orari({ orari, scelta, attivo, onScegli }: Props) {
  const { t } = useLingua();
  return (
    <div
      data-orari=""
      inert={!attivo}
      className={`mt-[24px] border-t border-t-filetto pt-[20px] [transition:opacity_.35s_ease] ${attivo ? 'opacity-100' : 'pointer-events-none opacity-30'}`}
    >
      <div className="mb-[12px] text-[13.5px] text-etichetta">{t(testi.prenotazione.orario)}</div>
      {attivo && orari.length === 0 && <p className="mt-0 mb-0 text-[13.5px] text-corpo">{t(testi.prenotazione.nessunOrario)}</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(74px,1fr))] gap-[6px]">
        {orari.map((s) => {
          const scelto = s === scelta;
          return (
            <button
              key={s}
              type="button"
              data-orario={s}
              aria-pressed={scelto}
              onClick={() => onScegli(s)}
              className={`cursor-pointer rounded-[2px] border border-solid px-[4px] py-[10px] font-mono text-[11.5px] [transition:all_.18s_ease] telefono:min-h-[44px] ${
                scelto ? 'border-accento bg-accento text-testo' : 'border-bordo bg-transparent text-corpo hover:border-etichetta'
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
}
