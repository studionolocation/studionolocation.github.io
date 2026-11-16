'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { creaCiclo, type Callback } from '@/lib/ciclo';
import { aggiornaVelocita, type StatoVelocita } from '@/lib/movimento';

// Un motore per pagina, creato al primo uso nel browser. La velocità dello scroll è la prima
// iscrizione, quindi è già aggiornata quando la leggono nastro, fondo e sequenza.
let ciclo: ReturnType<typeof creaCiclo> | null = null;
let statoVelocita: StatoVelocita = { y: 0, vel: 0, verso: 1 };

const leggiY = () => window.scrollY || document.documentElement.scrollTop || 0;

function motore() {
  if (ciclo) return ciclo;
  ciclo = creaCiclo({
    raf: (f) => requestAnimationFrame(f),
    caf: (id) => cancelAnimationFrame(id),
    scrollY: leggiY,
    altezza: () => window.innerHeight,
    errore: (e) => console.error('[nolocation]', e),
  });
  statoVelocita = { y: leggiY(), vel: 0, verso: 1 };
  ciclo.suFrame((_ora, dt) => { statoVelocita = aggiornaVelocita(statoVelocita, leggiY(), dt); });
  window.addEventListener('resize', () => ciclo?.forzaScroll(), { passive: true });
  return ciclo;
}

export const velocita = () => statoVelocita;

function useIscrizione(tipo: 'suFrame' | 'suScroll', fn: Callback, attivo: boolean) {
  const rif = useRef(fn);
  useEffect(() => { rif.current = fn; });
  useEffect(() => {
    if (!attivo) return;
    return motore()[tipo]((ora, dt) => rif.current(ora, dt));
  }, [tipo, attivo]);
}

export function useSuFrame(fn: Callback, attivo = true) { useIscrizione('suFrame', fn, attivo); }
export function useSuScroll(fn: Callback, attivo = true) { useIscrizione('suScroll', fn, attivo); }

// data-movimento lo imposta lo script di avvio; qui lo si tiene allineato se l'utente cambia
// l'impostazione del sistema a pagina aperta.
function iscriviMovimento(avvisa: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cambia = () => {
    document.documentElement.setAttribute('data-movimento', mq.matches ? 'off' : 'on');
    avvisa();
  };
  mq.addEventListener('change', cambia);
  return () => mq.removeEventListener('change', cambia);
}

export function useMovimento(): boolean {
  return useSyncExternalStore(
    iscriviMovimento,
    () => document.documentElement.getAttribute('data-movimento') !== 'off',
    () => true,
  );
}
