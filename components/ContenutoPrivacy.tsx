'use client';

import { privacy } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { GestioneConsensi } from '@/components/consenso/GestioneConsensi';

// Informativa (spec §4.3): bozza con i trattamenti reali, da completare e far verificare prima del lancio.
export function ContenutoPrivacy() {
  const { t, lingua } = useLingua();
  return (
    <section data-sezione="privacy" className="relative px-margine pt-[140px] pb-[clamp(80px,10vh,130px)]">
      <div className="mx-auto max-w-[760px]">
        <h1 className="mt-0 mb-[18px] text-[length:clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-.04em]">{t(privacy.titolo)}</h1>
        <p data-bozza="" className="mt-0 mb-[10px] border border-solid border-accento px-[16px] py-[12px] text-[14px] leading-[1.55] text-accento-testo">
          {t(privacy.avviso)}
        </p>
        <p className="mt-0 mb-[40px] font-mono text-[11px] text-etichetta">{t(privacy.aggiornamento)}</p>
        {privacy.sezioni.map((s, i) => (
          <div key={i} className="border-t border-t-filetto py-[24px]">
            <h2 className="mt-0 mb-[12px] text-[19px] font-semibold tracking-[-.02em]">{t(s.titolo)}</h2>
            {s.paragrafi.map((par, j) => (
              <p key={j} className="mt-0 mb-[12px] text-[16px] leading-[1.62] text-corpo [text-wrap:pretty]">{t(par)}</p>
            ))}
          </div>
        ))}
        <GestioneConsensi />
        <a
          href={lingua === 'en' ? '/en/' : '/'}
          className="mt-[24px] inline-flex items-center rounded-[3px] border border-solid border-bordo px-[26px] py-[15px] text-[14px] [transition:border-color_.2s_ease] hover:border-etichetta"
        >
          {t(privacy.torna)}
        </a>
      </div>
    </section>
  );
}
