import { describe, expect, it, vi } from 'vitest';
import { creaCiclo } from '@/lib/ciclo';

function ambienteFinto() {
  let coda: ((ora: number) => void)[] = [];
  let y = 0;
  let id = 1;
  const errori: unknown[] = [];
  const annullati: number[] = [];
  const ambiente = {
    raf: (fn: (ora: number) => void) => { coda.push(fn); return id++; },
    caf: (n: number) => { annullati.push(n); coda = []; },
    scrollY: () => y,
    altezza: () => 900,
    errore: (e: unknown) => { errori.push(e); },
  };
  // Di default il tempo avanza di 16 ms a frame, come in un browser; i test possono fissarlo.
  let adesso = 0;
  const frame = (ora = (adesso += 16)) => { adesso = ora; const c = coda; coda = []; c.forEach((f) => f(ora)); };
  return { ambiente, frame, scorri: (v: number) => { y = v; }, errori, annullati };
}

describe('ciclo', () => {
  it('chiama le callback di frame a ogni frame', () => {
    const a = ambienteFinto();
    const c = creaCiclo(a.ambiente);
    const f = vi.fn();
    c.suFrame(f);
    a.frame(); a.frame(); a.frame();
    expect(f).toHaveBeenCalledTimes(3);
  });

  it('chiama le callback di scroll al primo frame e poi solo quando lo scroll cambia', () => {
    const a = ambienteFinto();
    const c = creaCiclo(a.ambiente);
    const s = vi.fn();
    c.suScroll(s);
    a.frame(); a.frame();
    expect(s).toHaveBeenCalledTimes(1);
    a.scorri(120); a.frame();
    expect(s).toHaveBeenCalledTimes(2);
    c.forzaScroll(); a.frame();
    expect(s).toHaveBeenCalledTimes(3);
  });

  it('una callback che lancia non ferma le altre', () => {
    const a = ambienteFinto();
    const c = creaCiclo(a.ambiente);
    const dopo = vi.fn();
    c.suFrame(() => { throw new Error('rotta'); });
    c.suFrame(dopo);
    a.frame();
    expect(dopo).toHaveBeenCalledTimes(1);
    expect(a.errori).toHaveLength(1);
  });

  it('passa a ogni callback il tempo trascorso, limitato a 100 ms dopo una pausa', () => {
    const a = ambienteFinto();
    const c = creaCiclo(a.ambiente);
    const passi: number[] = [];
    c.suFrame((_ora, dt) => { passi.push(Math.round(dt * 100) / 100); });
    a.frame(1000); a.frame(1016); a.frame(1040); a.frame(5000);
    expect(passi).toEqual([16.67, 16, 24, 100]);
  });

  // Due frame con lo stesso timestamp (timer grossolani, browser sotto carico): il secondo non ha durata,
  // e con dt = 0 gli smorzamenti dividevano per zero e restavano NaN per sempre.
  it('un frame senza tempo trascorso non arriva alle callback', () => {
    const a = ambienteFinto();
    const c = creaCiclo(a.ambiente);
    const passi: number[] = [];
    c.suFrame((_ora, dt) => { passi.push(Math.round(dt * 100) / 100); });
    a.frame(1000); a.frame(1000); a.frame(1016);
    expect(passi).toEqual([16.67, 16]);
  });

  it('si ferma quando non resta nessuna iscrizione, e iscriversi due volte non duplica', () => {
    const a = ambienteFinto();
    const c = creaCiclo(a.ambiente);
    const f = vi.fn();
    const via1 = c.suFrame(f);
    c.suFrame(f);
    a.frame();
    expect(f).toHaveBeenCalledTimes(1);
    via1();
    expect(c.attivo()).toBe(false);
    expect(a.annullati).toHaveLength(1);
  });
});
