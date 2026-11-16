'use client';

import { useEffect, useRef, useState } from 'react';
import { sito, testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { urlEmail } from '@/lib/prenotazione/messaggio';

export type EsitoMostrato =
  | { tipo: 'whatsapp' | 'email'; url: string; testo: string; oggetto: string }
  | { tipo: 'inviata' | 'simulata' };

const RIGA =
  'flex w-full cursor-pointer items-center justify-between gap-[20px] border-0 border-b border-b-filetto bg-transparent px-0 py-[16px] text-left text-[15px] text-inherit [transition:padding-left_.3s_var(--ease-nolo)] hover:pl-[12px]';

// Dopo l'invio (spec §2.6): cosa è successo e le alternative, se WhatsApp o la posta non si sono aperti.
// Oggi, se il mailto: fallisce, l'utente non vede niente: qui c'è sempre una strada.
export function EsitoInvio({ esito, onNuova }: { esito: EsitoMostrato; onNuova: () => void }) {
  const { t } = useLingua();
  const p = testi.prenotazione;
  const [copia, setCopia] = useState<'pronta' | 'fatta' | 'manuale'>('pronta');
  const titolo = useRef<HTMLHeadingElement>(null);

  // Il link o il pulsante d'invio è appena sparito: senza questo, da tastiera il focus finirebbe sul body,
  // e il titolo annuncia l'esito ai lettori di schermo.
  useEffect(() => { titolo.current?.focus({ preventScroll: true }); }, []);

  const copiaTesto = async (testo: string) => {
    try {
      await navigator.clipboard.writeText(testo);
      setCopia('fatta');
    } catch {
      setCopia('manuale'); // nel browser di alcune app gli appunti non sono disponibili
    }
  };

  return (
    <div data-esito={esito.tipo} role="status" className="flex flex-col gap-[18px]">
      <div className="border-b border-b-filetto pb-[14px]">
        <h3 ref={titolo} tabIndex={-1} className="mt-0 mb-[8px] text-[18px] font-semibold tracking-[-.02em] outline-none">
          {t(p.esito[esito.tipo].titolo)}
        </h3>
        <p className="m-0 text-[14.5px] leading-[1.6] text-corpo [text-wrap:pretty]">{t(p.esito[esito.tipo].testo)}</p>
      </div>

      {(esito.tipo === 'whatsapp' || esito.tipo === 'email') && (
        <div className="border-t border-t-filetto">
          {esito.tipo === 'whatsapp' && (
            <a href={esito.url} target="_blank" rel="noopener noreferrer" className={RIGA}>
              <span>{t(p.azioni.whatsapp)}</span>
            </a>
          )}
          <a href={sito.instagram.url} target="_blank" rel="noopener noreferrer" className={RIGA}>
            <span>{t(p.azioni.instagram)}</span>
            <span className="text-[13px] text-etichetta">@{sito.instagram.utente}</span>
          </a>
          <a href={urlEmail(sito.email, esito.oggetto, esito.testo)} className={RIGA}>
            <span>{t(p.azioni.email)}</span>
            <span className="text-[13px] text-etichetta">{sito.email}</span>
          </a>
          <button type="button" onClick={() => void copiaTesto(esito.testo)} className={RIGA}>
            <span>{copia === 'fatta' ? t(p.azioni.copiato) : t(p.azioni.copia)}</span>
          </button>
          {copia === 'manuale' && (
            <textarea
              readOnly
              rows={8}
              value={esito.testo}
              onFocus={(e) => e.currentTarget.select()}
              className="mt-[12px] w-full rounded-[2px] border border-solid border-bordo bg-transparent p-[12px] font-mono text-[12px] text-corpo"
            />
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onNuova}
        className="self-start cursor-pointer rounded-[3px] border border-solid border-bordo bg-transparent px-[20px] py-[12px] text-[14px] text-testo [transition:border-color_.2s_ease] hover:border-etichetta"
      >
        {t(p.azioni.nuova)}
      </button>
    </div>
  );
}
