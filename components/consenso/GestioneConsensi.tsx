'use client';

import type { Fornitore } from '@/lib/consenso';
import { privacy } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useConsenso } from '@/lib/usaConsenso';

function Scelta({ fornitore, etichetta }: { fornitore: Fornitore; etichetta: string }) {
  const { t } = useLingua();
  const c = privacy.consensi;
  const [attivo, , revoca] = useConsenso(fornitore);
  return (
    <div data-consenso={fornitore} className="flex items-center justify-between gap-[16px] border-b border-b-filetto py-[14px]">
      <span className="text-[15px]">
        {etichetta} <span className="font-mono text-[11px] text-etichetta">· <span data-stato="">{t(attivo ? c.attivo : c.spento)}</span></span>
      </span>
      <button
        type="button"
        onClick={revoca}
        disabled={!attivo}
        aria-label={`${t(c.disattiva)}: ${etichetta}`}
        className="cursor-pointer rounded-[2px] border border-solid border-bordo bg-transparent px-[13px] py-[8px] text-[13px] text-testo [transition:border-color_.2s_ease] enabled:hover:border-accento disabled:cursor-default disabled:opacity-35 telefono:min-h-[44px]"
      >
        {t(c.disattiva)}
      </button>
    </div>
  );
}

// "Le tue scelte" (revisione, GDPR art. 7.3): revocare il consenso agli embed è facile quanto darlo.
export function GestioneConsensi() {
  const { t } = useLingua();
  const c = privacy.consensi;
  return (
    <div data-consensi="" className="border-t border-t-filetto py-[24px]">
      <h2 className="mt-0 mb-[12px] text-[19px] font-semibold tracking-[-.02em]">{t(c.titolo)}</h2>
      <p className="mt-0 mb-[12px] text-[16px] leading-[1.62] text-corpo [text-wrap:pretty]">{t(c.testo)}</p>
      <div className="border-t border-t-filetto">
        <Scelta fornitore="spotify" etichetta={t(c.spotify)} />
        <Scelta fornitore="google" etichetta={t(c.google)} />
      </div>
    </div>
  );
}
