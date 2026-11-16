import { describe, expect, it } from 'vitest';
import { SCRIPT_AVVIO, statoMovimento } from '@/lib/avvio';

// Esegue lo script con document e matchMedia finti e restituisce gli attributi impostati su <html>.
function esegui(riduci: boolean | 'errore') {
  const attributi: Record<string, string> = {};
  const documento = { documentElement: { setAttribute: (k: string, v: string) => { attributi[k] = v; } } };
  const matchMedia = () => {
    if (riduci === 'errore') throw new Error('matchMedia assente');
    return { matches: riduci };
  };
  new Function('document', 'matchMedia', SCRIPT_AVVIO)(documento, matchMedia);
  return attributi;
}

describe('avvio', () => {
  it('spegne il movimento con prefers-reduced-motion', () => {
    expect(statoMovimento(true)).toBe('off');
    expect(statoMovimento(false)).toBe('on');
  });
  it('imposta data-js e data-movimento prima del primo disegno', () => {
    expect(esegui(false)).toEqual({ 'data-js': '', 'data-movimento': 'on' });
    expect(esegui(true)).toEqual({ 'data-js': '', 'data-movimento': 'off' });
  });
  it('se matchMedia fallisce il movimento resta acceso', () => {
    expect(esegui('errore')['data-movimento']).toBe('on');
  });
});
