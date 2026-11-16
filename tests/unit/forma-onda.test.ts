import { describe, expect, it } from 'vitest';
import { BARRE, formatoTempo, generaBarre, geometriaBarre } from '@/lib/forma-onda';

// Copia letterale di initPlayer.mk del prototipo: è il riferimento da non tradire.
function prototipo(seed: number) {
  const N = 116;
  const out: number[] = []; let s = seed;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < N; i++) {
    const x = i / N;
    const env = 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.1)), 0.5);
    const beat = (i % 8 === 0) ? 1.24 : (i % 4 === 0 ? 1.1 : 1);
    out.push(Math.max(0.06, Math.min(1, env * beat * (0.45 + rnd() * 0.65))));
  }
  return out;
}

describe('forma d’onda', () => {
  it('barre identiche al prototipo per ogni traccia', () => {
    for (const seme of [7, 23, 41, 59]) expect(generaBarre(seme)).toEqual(prototipo(seme));
  });
  it('sul desktop la geometria è quella del prototipo (spazio 3 px)', () => {
    const g = geometriaBarre(850);
    expect(g.spazio).toBe(3);
    expect(g.barra).toBeCloseTo((850 - 3 * 115) / 116);
  });
  it('sul telefono le barre stanno tutte nel canvas', () => {
    for (const w of [288, 354, 390]) {
      const g = geometriaBarre(w);
      expect((BARRE - 1) * g.passo + g.barra).toBeLessThanOrEqual(w + 1e-9);
      expect(g.barra).toBeGreaterThan(0);
    }
  });
  it('tempo in minuti e secondi', () => {
    expect(formatoTempo(0)).toBe('0:00');
    expect(formatoTempo(59.9)).toBe('0:59');
    expect(formatoTempo(192)).toBe('3:12');
  });
});
