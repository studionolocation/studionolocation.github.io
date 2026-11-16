'use client';

import { sito, testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { config } from '@/lib/sito';
import { AnteprimaMappa } from '@/components/consenso/AnteprimaMappa';

const RIGA =
  'flex items-center justify-between gap-[20px] border-b border-b-filetto py-[18px] text-[16px] [transition:padding-left_.3s_var(--ease-nolo)] hover:pl-[12px]';

// Contatti (righe 514–530): mappa e, accanto, email e Instagram. WhatsApp compare quando lo studio
// ha fornito il numero, perché è lì che confermate le sessioni.
export function Contatti() {
  const { t } = useLingua();
  const c = testi.contatti;
  return (
    <section id="contatti" data-sezione="contatti" className="relative border-t border-t-filetto">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] tablet:grid-cols-[minmax(0,1fr)]">
        <AnteprimaMappa />
        <div className="flex flex-col justify-center gap-[22px] p-[clamp(34px,5vw,72px)]">
          <h2 className="m-0 text-[length:clamp(26px,3vw,44px)] leading-[1.05] font-semibold tracking-[-.04em]">{t(c.titolo)}</h2>
          <p className="m-0 max-w-[400px] text-[16px] leading-[1.6] text-corpo [text-wrap:pretty]">{t(c.testo)}</p>
          <div className="mt-[4px] border-t border-t-filetto">
            <a href={`mailto:${sito.email}`} className={RIGA}>
              <span>{sito.email}</span>
            </a>
            <a href={sito.instagram.url} target="_blank" rel="noopener noreferrer" className={RIGA}>
              <span>@{sito.instagram.utente}</span>
              <span className="text-[13px] text-etichetta">{c.instagram}</span>
            </a>
            {config.whatsapp && (
              <a href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noopener noreferrer" className={RIGA}>
                <span>+{config.whatsapp}</span>
                <span className="text-[13px] text-etichetta">WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
