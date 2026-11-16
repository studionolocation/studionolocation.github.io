'use client';

import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { Rivela } from '@/components/ui/Rivela';

// "Cosa facciamo" (righe 155–197): lista editoriale con filetti, non quattro card uguali.
// Al passaggio numero e titolo prendono l'accento (nel prototipo via JS, qui con group-hover).
export function Servizi() {
  const { t } = useLingua();
  const s = testi.servizi;
  return (
    <section
      id="servizi"
      data-sezione="servizi"
      className="relative px-margine pt-[clamp(70px,9vh,116px)] pb-[clamp(96px,13vh,168px)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <Rivela
          tipo="su"
          as="h2"
          mb="clamp(40px,5vw,72px)"
          className="mt-0 text-[length:clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-.04em]"
        >
          {t(s.titolo)}
        </Rivela>

        <div className="border-t border-t-filetto">
          {s.voci.map((v, i) => (
            <Rivela
              key={i}
              tipo="dissolvenza"
              as="article"
              data-servizio=""
              className="group grid grid-cols-[44px_minmax(0,1fr)_minmax(0,1.5fr)] items-start gap-x-[32px] gap-y-[20px] border-b border-b-filetto py-[clamp(26px,3vw,42px)] [transition:color_.25s_ease] tablet:grid-cols-[28px_minmax(0,1fr)]"
            >
              <div data-numero="" className="pt-[7px] font-mono text-[11px] text-etichetta [transition:color_.25s_ease] group-hover:text-accento-testo">
                {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="m-0 text-[length:clamp(23px,2.5vw,34px)] font-semibold tracking-[-.03em] [transition:color_.25s_ease] group-hover:text-accento-testo">
                {t(v.titolo)}
              </h3>
              <div className="tablet:col-start-2">
                <p className="mt-0 mb-[12px] text-[16px] leading-[1.62] text-corpo [text-wrap:pretty]">{t(v.testo)}</p>
                <div className="font-mono text-[11px] text-etichetta">{t(v.nota)}</div>
              </div>
            </Rivela>
          ))}
        </div>
      </div>
    </section>
  );
}
