'use client';

import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { Rivela } from '@/components/ui/Rivela';

// "Come lavoriamo" del prototipo (righe 141–153): una frase grande, poi due blocchi asimmetrici.
export function ComeLavoriamo() {
  const { t } = useLingua();
  const c = testi.comeLavoriamo;
  return (
    <section
      data-sezione="come-lavoriamo"
      className="relative px-margine pt-[clamp(96px,13vh,168px)] pb-[clamp(70px,9vh,116px)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <Rivela
          tipo="su"
          as="p"
          mb="clamp(56px,7vw,104px)"
          className="mt-0 mr-0 ml-auto max-w-[900px] text-[length:clamp(22px,2.9vw,40px)] leading-[1.32] font-normal tracking-[-.025em] text-testo [text-wrap:pretty]"
        >
          {t(c.frase)}
        </Rivela>

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-[clamp(24px,4vw,72px)] border-t border-t-filetto pt-[34px] tablet:grid-cols-[minmax(0,1fr)]">
          <Rivela tipo="dissolvenza" as="h3" className="m-0 text-[19px] font-semibold tracking-[-.02em]">
            {t(c.titolo)}
          </Rivela>
          <div>
            {c.paragrafi.map((p, i) => (
              <Rivela
                key={i}
                tipo="dissolvenza"
                as="p"
                className={`${i < c.paragrafi.length - 1 ? 'mb-[20px]' : 'mb-0'} mt-0 max-w-[620px] text-[16px] leading-[1.62] text-corpo [text-wrap:pretty]`}
              >
                {t(p)}
              </Rivela>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
