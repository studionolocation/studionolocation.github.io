'use client';

import { ospiti, testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { AnteprimaSpotify } from '@/components/consenso/AnteprimaSpotify';
import { Rivela } from '@/components/ui/Rivela';

// "I nostri ospiti" (righe 371–406). Sono ospiti, non artisti dello studio: il testo lo dice (HANDOFF §8).
export function Ospiti() {
  const { t } = useLingua();
  const o = testi.ospiti;
  return (
    <section
      id="artisti"
      data-sezione="ospiti"
      className="relative overflow-hidden border-t border-t-filetto pt-[clamp(70px,9vh,110px)] pb-[clamp(80px,10vh,130px)]"
    >
      <div className="mx-auto mb-[clamp(30px,4vw,48px)] max-w-[1440px] px-margine">
        <Rivela tipo="su" as="h2" mb="12px" className="mt-0 text-[length:clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-.04em]">
          {t(o.titolo)}
        </Rivela>
        <Rivela tipo="dissolvenza" as="p" className="m-0 max-w-[600px] text-[16px] leading-[1.6] text-corpo [text-wrap:pretty]">
          {t(o.testo)}
        </Rivela>
      </div>
      {/* scroll-px: lo snap allinea gli ospiti al margine della pagina, come il titolo, e non al bordo. */}
      <div className="flex snap-x snap-mandatory scroll-px-margine gap-[14px] overflow-x-auto px-margine pb-[10px]">
        {ospiti.map((ospite, i) => (
          <div key={ospite.spotifyId} data-ospite="" className="flex-[0_0_300px] snap-start">
            <div className="mb-[11px] flex items-baseline justify-between gap-[10px] border-b border-b-filetto pb-[9px]">
              <span className="text-[14px] font-semibold tracking-[-.01em]">{ospite.nome}</span>
              <span className="font-mono text-[10px] text-etichetta">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <div className="overflow-hidden border border-solid border-filetto">
              <AnteprimaSpotify ospite={ospite} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
