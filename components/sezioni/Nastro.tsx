'use client';

import { useEffect, useRef } from 'react';
import { sito, testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useMovimento, useSuFrame, velocita } from '@/lib/motore';
import { avanzaNastro } from '@/lib/movimento';

// Nastro dei marchi (righe 103–108): scorre sempre, accelera con lo scroll e inverte quando risali.
export function Nastro() {
  const { t } = useLingua();
  const movimento = useMovimento();
  const rif = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const meta = useRef(0);

  // Il giro dura quanto la distanza fra l'inizio delle due copie. Metà di scrollWidth (come nel
  // prototipo) ignorava i 44 px fra le copie, e a ogni riavvolgimento il nastro scattava di 22 px.
  useEffect(() => {
    const misura = () => {
      const el = rif.current;
      const [prima, seconda] = el ? ([...el.children] as HTMLElement[]) : [];
      meta.current = prima && seconda ? seconda.offsetLeft - prima.offsetLeft : 0;
      el?.setAttribute('data-periodo', String(meta.current));
    };
    misura();
    // Con i font caricati la larghezza cambia: si rimisura allora, non dopo un tempo fisso.
    void document.fonts?.ready.then(misura).catch(() => {});
    window.addEventListener('resize', misura, { passive: true });
    return () => window.removeEventListener('resize', misura);
  }, []);

  useSuFrame((_ora, dt) => {
    const el = rif.current;
    if (!el || !meta.current) return;
    const v = velocita();
    x.current = avanzaNastro(x.current, v.vel, v.verso, meta.current, dt);
    el.style.transform = `translate3d(${x.current.toFixed(2)}px,0,0)`;
  }, movimento);

  const elenco = (copia: boolean) => (
    <span className="flex gap-[44px]" aria-hidden={copia || undefined}>
      {sito.marchi.map((m) => <span key={m}>{m}</span>)}
    </span>
  );

  return (
    <div
      data-sezione="nastro"
      role="group"
      aria-label={t(testi.nastro.etichetta)}
      className="relative z-[2] overflow-hidden border-y border-y-filetto py-[13px]"
    >
      <div
        ref={rif}
        data-scorrevole=""
        className="flex w-max gap-[44px] font-mono text-[11px] tracking-[.14em] text-etichetta uppercase will-change-transform"
      >
        {elenco(false)}
        {elenco(true)}
      </div>
    </div>
  );
}
