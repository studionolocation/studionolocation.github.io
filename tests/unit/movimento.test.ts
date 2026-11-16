import { describe, expect, it } from 'vitest';
import {
  aggiornaVelocita, avanzaNastro, avanzaOnde, avanzaTenda, clamp01, easeInOutCubic, FRAME, insegui, inVista,
  ondeIniziali, parallasseHero, passoSequenza, progressoSezione, scalaFotogramma, tendaIniziale, testataPiena,
  type StatoVelocita,
} from '@/lib/movimento';

describe('funzioni di base', () => {
  it('clamp01 e curva', () => {
    expect([clamp01(-1), clamp01(0.3), clamp01(2)]).toEqual([0, 0.3, 1]);
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.25)).toBeCloseTo(0.0625);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    expect(easeInOutCubic(0.75)).toBeCloseTo(0.9375);
    expect(easeInOutCubic(1)).toBe(1);
  });
  it('insegui avanza dell’8,5% e aggancia sotto 0,0004', () => {
    expect(insegui(0, 1)).toBeCloseTo(0.085);
    expect(insegui(0.9997, 1)).toBe(1);
  });
});

describe('sequenza', () => {
  it('progresso della sezione alta 4 schermi', () => {
    expect(progressoSezione(0, 4000, 1000)).toBe(0);
    expect(progressoSezione(-1500, 4000, 1000)).toBe(0.5);
    expect(progressoSezione(-5000, 4000, 1000)).toBe(1);
    expect(progressoSezione(300, 4000, 1000)).toBe(0);
    expect(progressoSezione(0, 800, 1000)).toBeNull();
  });
  it('passo e avanzamento dentro il passo', () => {
    expect(passoSequenza(0, 4)).toEqual({ passo: 0, t: 0 });
    const a = passoSequenza(0.3, 4);
    expect(a.passo).toBe(1);
    expect(a.t).toBeCloseTo(0.2);
    expect(passoSequenza(1, 4)).toEqual({ passo: 3, t: 1 });
  });
  it('la foto del passo corrente cresce con t, le altre restano alla scala piena', () => {
    expect(scalaFotogramma(1, 1, 0.5)).toBeCloseTo(1.0575);
    expect(scalaFotogramma(0, 1, 0.5)).toBeCloseTo(1.085);
  });
});

describe('tenda', () => {
  it('parte ferma fuori schermo e cambia foto a metà corsa', () => {
    let s = tendaIniziale(0);
    let r = avanzaTenda(s, 0, 0);
    expect(r.x).toBe(-101);
    r = avanzaTenda(r.stato, 1, 1000);          // lo scroll entra nel passo 1
    expect(r.x).toBe(-101);
    expect(r.stato.mostrato).toBe(0);
    r = avanzaTenda(r.stato, 1, 1200);          // e = 0,32: foto ancora coperta dalla vecchia
    expect(r.stato.mostrato).toBe(0);
    r = avanzaTenda(r.stato, 1, 1310);          // e = 0,5
    expect(r.x).toBeCloseTo(0);
    expect(r.stato.mostrato).toBe(1);
    r = avanzaTenda(r.stato, 1, 1620);          // fine corsa
    expect(r.x).toBe(-101);
    expect(r.stato.inizio).toBeNull();
    s = r.stato;
    expect(s.mostrato).toBe(1);
  });
  it('cambia bersaglio mentre corre senza ripartire', () => {
    let r = avanzaTenda(tendaIniziale(0), 1, 1000);
    r = avanzaTenda(r.stato, 2, 1100);
    expect(r.stato.inizio).toBe(1000);
    expect(r.stato.inAttesa).toBe(2);
    r = avanzaTenda(r.stato, 2, 1310);
    expect(r.stato.mostrato).toBe(2);
  });
});

describe('velocità, nastro, onde', () => {
  it('velocità smorzata e verso', () => {
    const a = aggiornaVelocita({ y: 0, vel: 0, verso: 1 }, 26);
    expect(a.vel).toBeCloseTo(0.09);
    expect(a.verso).toBe(1);
    expect(aggiornaVelocita({ y: 100, vel: 0, verso: 1 }, 50).verso).toBe(-1);
  });
  it('nastro: scorre, si avvolge a metà larghezza e inverte risalendo', () => {
    expect(avanzaNastro(0, 0, 1, 500)).toBeCloseTo(-0.35);
    expect(avanzaNastro(-499.9, 0, 1, 500)).toBeCloseTo(-0.25);
    expect(avanzaNastro(0, 0, -1, 500)).toBeCloseTo(-499.65);
    expect(avanzaNastro(-10, 0, 1, 0)).toBe(-10);
  });
  it('onde: energia minima 0,12 e tempo che avanza', () => {
    const s = avanzaOnde(ondeIniziali(0), 0, 5000, 900);
    expect(s.energia).toBeCloseTo(0.12);
    expect(s.tempo).toBeCloseTo(0.0038 + 0.12 * 0.016);
    expect(avanzaOnde(ondeIniziali(0), 30, 5000, 900).energia).toBeGreaterThan(0.12);
  });
});

// Il prototipo smorzava per frame: a 120 Hz tutto andava al doppio, a 30 fps a metà.
// Qui ogni passo riceve dt in millisecondi; a 60 fps (dt = FRAME) il risultato è identico al prototipo.
describe('indipendenza dal frame rate', () => {
  it('insegui: due frame a 60 fps valgono un frame a 30 fps', () => {
    const due = insegui(insegui(0, 1), 1);
    expect(insegui(0, 1, 0.085, 0.0004, FRAME * 2)).toBeCloseTo(due, 6);
  });
  it('nastro: a 120 Hz ogni frame avanza della metà', () => {
    expect(avanzaNastro(-10, 0, 1, 500, FRAME / 2)).toBeCloseTo(-10.175);
  });
  it('velocità: lo stesso scroll al secondo dà la stessa velocità a 60 e a 120 fps', () => {
    let a: StatoVelocita = { y: 0, vel: 0, verso: 1 };
    let b: StatoVelocita = { y: 0, vel: 0, verso: 1 };
    for (let i = 1; i <= 60; i++) a = aggiornaVelocita(a, i * 10, FRAME);
    for (let i = 1; i <= 120; i++) b = aggiornaVelocita(b, i * 5, FRAME / 2);
    expect(b.vel).toBeCloseTo(a.vel, 2);
  });
  it('con dt = 0 non cambia nulla e non compare NaN', () => {
    const v: StatoVelocita = { y: 300, vel: 0.4, verso: 1 };
    expect(aggiornaVelocita(v, 300, 0)).toEqual(v);
    const o = { y: 300, energia: 0.3, tempo: 12, bagliore: 0.2 };
    expect(avanzaOnde(o, 300, 5000, 900, 0)).toEqual(o);
    expect(insegui(0.2, 1, 0.085, 0.0004, 0)).toBe(0.2);
    expect(avanzaNastro(-10, 0.5, 1, 500, 0)).toBe(-10);
  });
  it('onde: il tempo avanza allo stesso ritmo a 30 e a 60 fps', () => {
    let a = ondeIniziali(0);
    let b = ondeIniziali(0);
    for (let i = 0; i < 60; i++) a = avanzaOnde(a, 0, 5000, 900, FRAME);
    for (let i = 0; i < 30; i++) b = avanzaOnde(b, 0, 5000, 900, FRAME * 2);
    expect(b.tempo).toBeCloseTo(a.tempo, 4);
  });
});

describe('soglie', () => {
  it('parallasse fino a 1,3 schermi', () => {
    expect(parallasseHero(100, 900)).toBeCloseTo(22);
    expect(parallasseHero(1200, 900)).toBeNull();
  });
  it('in vista sotto il 94% della finestra', () => {
    expect(inVista(800, 1200, 900)).toBe(true);
    expect(inVista(850, 1200, 900)).toBe(false);
    expect(inVista(-400, -190, 900)).toBe(false);
  });
  it('testata piena oltre 40 px', () => {
    expect(testataPiena(40)).toBe(false);
    expect(testataPiena(41)).toBe(true);
  });
});
