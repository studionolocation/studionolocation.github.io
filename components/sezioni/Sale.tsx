'use client';

import type { Sala } from '@/content/tipi';
import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { Immagine } from '@/components/ui/Immagine';
import { Rivela } from '@/components/ui/Rivela';

interface Stile { altezza: string; titolo: string; testo: string; sizes: string }

const REGIA: Stile = {
  altezza: 'h-[min(70vh,600px)]',
  titolo: 'text-[length:clamp(24px,2.8vw,38px)]',
  testo: 'max-w-[420px]',
  sizes: '(max-width: 940px) 100vw, 58vw',
};
const CABINA: Stile = {
  altezza: 'h-[min(54vh,460px)]',
  titolo: 'text-[length:clamp(22px,2.2vw,30px)]',
  testo: 'max-w-[340px]',
  sizes: '(max-width: 940px) 100vw, 40vw',
};

function Pannello({ sala, stile }: { sala: Sala; stile: Stile }) {
  const { t } = useLingua();
  return (
    <Rivela tipo="apertura" as="article" data-sala="" className={`group relative overflow-hidden ${stile.altezza}`}>
      <Immagine
        chiave={sala.foto}
        alt={t(sala.alt)}
        sizes={stile.sizes}
        className="absolute inset-0 h-full w-full object-cover opacity-[.62] [transition:scale_1.2s_var(--ease-nolo),opacity_.5s_ease] group-hover:scale-[1.04] group-hover:opacity-75 [html[data-movimento=off]_&]:group-hover:scale-100"
      />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(38,36,37,.92) 4%, rgba(38,36,37,.05) 58%)' }} />
      <div className="absolute right-0 bottom-0 left-0 p-[clamp(20px,2.4vw,34px)]">
        <h3 className={`mt-0 mb-[10px] font-semibold tracking-[-.035em] ${stile.titolo}`}>{t(sala.titolo)}</h3>
        <p className={`mt-0 mb-[14px] text-[15.5px] leading-[1.55] text-corpo [text-wrap:pretty] ${stile.testo}`}>{t(sala.testo)}</p>
        <div className="font-mono text-[11px] text-etichetta">{sala.dettaglio}</div>
      </div>
    </Rivela>
  );
}

// "Le sale" (righe 199–220): due pannelli fotografici di dimensioni diverse, allineati in basso.
export function Sale() {
  return (
    <section data-sezione="sale" className="relative px-margine pt-0 pb-[clamp(96px,13vh,168px)]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] items-end gap-[16px] tablet:grid-cols-[minmax(0,1fr)]">
        <Pannello sala={testi.sale.regia} stile={REGIA} />
        <Pannello sala={testi.sale.cabina} stile={CABINA} />
      </div>
    </section>
  );
}
