import { describe, expect, it, vi } from 'vitest';
import { creaStoreConsenso, haConsenso, salvaConsenso, type Archivio } from '@/lib/consenso';

const memoria = (): Archivio => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: (k) => { m.delete(k); } };
};
const rotto: Archivio = {
  getItem: () => { throw new Error('bloccato'); },
  setItem: () => { throw new Error('bloccato'); },
  removeItem: () => { throw new Error('bloccato'); },
};

describe('consenso', () => {
  it('senza scelta salvata non c’è consenso; dopo il salvataggio sì, per quel fornitore', () => {
    const a = memoria();
    expect(haConsenso('spotify', a)).toBe(false);
    salvaConsenso('spotify', a);
    expect(haConsenso('spotify', a)).toBe(true);
    expect(haConsenso('google', a)).toBe(false);
  });
  it('se lo storage non è disponibile non lancia e non c’è consenso', () => {
    expect(haConsenso('spotify', rotto)).toBe(false);
    expect(() => salvaConsenso('spotify', rotto)).not.toThrow();
    expect(haConsenso('spotify', null)).toBe(false);
  });
  it('lo store avvisa tutte le anteprime, e senza storage ricorda la scelta per la visita', () => {
    const store = creaStoreConsenso(() => rotto);
    const avvisa = vi.fn();
    const via = store.iscrivi(avvisa);
    expect(store.ha('spotify')).toBe(false);
    store.consenti('spotify');
    expect(store.ha('spotify')).toBe(true);
    expect(store.ha('google')).toBe(false);
    expect(avvisa).toHaveBeenCalledTimes(1);
    via();
    store.consenti('google');
    expect(avvisa).toHaveBeenCalledTimes(1);
  });

  // Revisione: revocare deve essere facile quanto consentire (GDPR art. 7.3), non "svuota i dati del sito".
  it('la revoca cancella la scelta salvata e quella in memoria, e avvisa le anteprime', () => {
    const a = memoria();
    const store = creaStoreConsenso(() => a);
    const avvisa = vi.fn();
    store.iscrivi(avvisa);
    store.consenti('spotify');
    store.consenti('google');
    store.revoca('spotify');
    expect(store.ha('spotify')).toBe(false);
    expect(haConsenso('spotify', a)).toBe(false);
    expect(store.ha('google')).toBe(true);
    expect(avvisa).toHaveBeenCalledTimes(3);
  });

  it('la revoca funziona anche senza storage', () => {
    const store = creaStoreConsenso(() => rotto);
    store.consenti('google');
    expect(() => store.revoca('google')).not.toThrow();
    expect(store.ha('google')).toBe(false);
  });
});
