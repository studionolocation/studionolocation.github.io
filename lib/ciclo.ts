// Un solo ciclo requestAnimationFrame per tutto il sito (spec §2.5).
// suFrame: a ogni frame. suScroll: solo quando cambiano scrollY o altezza della finestra, o su richiesta.
// Ogni callback è isolata: se una lancia, le altre continuano. Il ciclo si ferma quando nessuno ascolta.
import { FRAME } from '@/lib/movimento';

export interface Ambiente {
  raf(fn: (ora: number) => void): number;
  caf(id: number): void;
  scrollY(): number;
  altezza(): number;
  errore(e: unknown): void;
}

/** ora: timestamp del frame; dt: millisecondi dal frame precedente (limitati a 100 dopo una pausa). */
export type Callback = (ora: number, dt: number) => void;

export function creaCiclo(amb: Ambiente) {
  const frame = new Set<Callback>();
  const scroll = new Set<Callback>();
  let id: number | null = null;
  let ultimaOra: number | null = null;
  let ultimoY = Number.NaN;
  let ultimaH = Number.NaN;
  let forza = false;

  const esegui = (insieme: Set<Callback>, ora: number, dt: number) => {
    for (const f of insieme) {
      try { f(ora, dt); } catch (e) { amb.errore(e); }
    }
  };

  const giro = (ora: number) => {
    id = amb.raf(giro);
    const trascorso = ultimaOra === null ? FRAME : ora - ultimaOra;
    // Stesso timestamp del frame precedente (timer grossolani, browser sotto carico): nessun tempo è
    // passato, quindi non c'è niente da far avanzare. Con dt = 0 gli smorzamenti davano NaN.
    if (trascorso <= 0) return;
    const dt = Math.min(trascorso, 100);
    ultimaOra = ora;
    const y = amb.scrollY();
    const h = amb.altezza();
    if (forza || y !== ultimoY || h !== ultimaH) {
      ultimoY = y; ultimaH = h; forza = false;
      esegui(scroll, ora, dt);
    }
    esegui(frame, ora, dt);
  };

  const avvia = () => { if (id === null) id = amb.raf(giro); };
  const fermaSeVuoto = () => {
    if (frame.size === 0 && scroll.size === 0 && id !== null) { amb.caf(id); id = null; ultimaOra = null; }
  };

  return {
    suFrame(f: Callback) { frame.add(f); avvia(); return () => { frame.delete(f); fermaSeVuoto(); }; },
    suScroll(f: Callback) { scroll.add(f); forza = true; avvia(); return () => { scroll.delete(f); fermaSeVuoto(); }; },
    forzaScroll() { forza = true; },
    attivo: () => id !== null,
  };
}
