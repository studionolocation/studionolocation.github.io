import { describe, expect, it } from 'vitest';
import { elenco, testo } from '@/lib/testo';

describe('testo', () => {
  it('restituisce la stringa semplice in entrambe le lingue', () => {
    expect(testo('Mix & Master', 'it')).toBe('Mix & Master');
    expect(testo('Mix & Master', 'en')).toBe('Mix & Master');
  });
  it('sceglie la lingua nelle coppie', () => {
    expect(testo({ it: 'Servizi', en: 'Services' }, 'en')).toBe('Services');
    expect(testo({ it: 'Servizi', en: 'Services' }, 'it')).toBe('Servizi');
  });
  it('sceglie la lingua negli elenchi', () => {
    expect(elenco({ it: ['L', 'M'], en: ['M', 'T'] }, 'en')).toEqual(['M', 'T']);
  });
});
