'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useMovimento } from '@/lib/motore';
import { Rivela } from '@/components/ui/Rivela';

const nessunaIscrizione = () => () => {};
// Vero solo nel browser dopo l'idratazione: nell'HTML statico, letto anche senza JavaScript, le risposte
// sono aperte (la chiusura sta in globals.css sotto [data-js]) e non vanno nascoste ai lettori di schermo.
const useMontato = () => useSyncExternalStore(nessunaIscrizione, () => true, () => false);

// Una risposta: l'altezza anima da 0 a scrollHeight, poi passa ad "auto" così segue lingua e
// ridimensionamenti (nel prototipo restava fissa in px e un testo più lungo veniva tagliato).
function Risposta({ aperta, id, etichetta, children }: { aperta: boolean; id: string; etichetta: string; children: string }) {
  const rif = useRef<HTMLDivElement>(null);
  const movimento = useMovimento();
  const montato = useMontato();

  useEffect(() => {
    const el = rif.current;
    if (!el) return;
    if (!movimento) { el.style.height = aperta ? 'auto' : '0px'; return; }
    if (aperta) {
      el.style.height = `${el.scrollHeight}px`;
      const fine = () => { if (el.style.height !== '0px') el.style.height = 'auto'; };
      el.addEventListener('transitionend', fine, { once: true });
      return () => el.removeEventListener('transitionend', fine);
    }
    if (!el.style.height || el.style.height === '0px') return; // mai aperta, o già chiusa: niente lampo
    if (el.style.height === 'auto') el.style.height = `${el.scrollHeight}px`;
    void el.offsetHeight; // da auto a px prima di tornare a 0, altrimenti niente transizione
    el.style.height = '0px';
  }, [aperta, movimento]);

  return (
    <div
      ref={rif}
      id={id}
      role="region"
      aria-labelledby={etichetta}
      aria-hidden={montato ? !aperta : undefined}
      data-risposta=""
      className="overflow-hidden [transition:height_.4s_var(--ease-nolo)] [html[data-movimento=off]_&]:transition-none"
    >
      <p className="mt-0 mb-[24px] max-w-[620px] text-[15.5px] leading-[1.65] text-corpo [text-wrap:pretty]">{children}</p>
    </div>
  );
}

// "Prima di prenotare" (righe 408–456): sei domande ricavate dal contratto, una aperta alla volta.
export function Faq() {
  const { t } = useLingua();
  const f = testi.faq;
  const [aperta, setAperta] = useState<number | null>(null);
  const montato = useMontato();

  return (
    <section id="faq" data-sezione="faq" className="relative border-t border-t-filetto px-margine py-[clamp(80px,10vh,130px)]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,.7fr)_minmax(0,1.7fr)] items-start gap-[clamp(28px,5vw,90px)] tablet:grid-cols-[minmax(0,1fr)]">
        <Rivela tipo="su" as="h2" className="m-0 text-[length:clamp(28px,3.2vw,46px)] leading-[1.02] font-semibold tracking-[-.04em]">
          {t(f.titolo)}
        </Rivela>
        <div className="border-t border-t-filetto">
          {f.voci.map((v, i) => {
            const aperto = aperta === i;
            return (
              <div key={i} className="border-b border-b-filetto">
                <button
                  type="button"
                  id={`faq-domanda-${i}`}
                  aria-expanded={montato ? aperto : undefined}
                  aria-controls={`faq-risposta-${i}`}
                  onClick={() => setAperta(aperto ? null : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-[24px] border-0 bg-transparent px-0 py-[24px] text-left text-inherit"
                >
                  <span className="text-[length:clamp(16.5px,1.4vw,20px)] tracking-[-.015em]">{t(v.domanda)}</span>
                  <span
                    data-faq-segno=""
                    aria-hidden="true"
                    className={`shrink-0 text-[18px] text-accento-testo [transition:rotate_.35s_var(--ease-nolo)] [html[data-movimento=off]_&]:transition-none ${aperto ? 'rotate-45' : 'rotate-0'}`}
                  >
                    +
                  </span>
                </button>
                <Risposta aperta={aperto} id={`faq-risposta-${i}`} etichetta={`faq-domanda-${i}`}>
                  {t(v.risposta)}
                </Risposta>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
