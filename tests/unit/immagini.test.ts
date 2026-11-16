import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { attrezzatura, testi } from '@/lib/contenuti';
import { immagine, srcPredefinita, srcSet } from '@/lib/immagini';

const studio = [testi.hero.foto, ...testi.sequenza.passi.map((p) => p.foto), testi.sale.regia.foto, testi.sale.cabina.foto];
const gear = attrezzatura.map((v) => v.immagine);

describe('immagini', () => {
  it('ogni immagine usata ha l’originale in media/', () => {
    for (const k of studio) expect(existsSync(`media/${k}.jpg`), k).toBe(true);
    for (const k of gear) expect(existsSync(`media/${k}.png`), k).toBe(true);
  });
  it('ogni immagine usata ha varianti crescenti, mai più larghe dell’originale, presenti in public/', () => {
    for (const k of [...studio, ...gear]) {
      const v = immagine(k);
      expect(v.larghezze.length, k).toBeGreaterThan(0);
      expect([...v.larghezze].sort((a, b) => a - b), k).toEqual(v.larghezze);
      expect(Math.max(...v.larghezze), k).toBeLessThanOrEqual(v.larghezza);
      for (const f of v.formati) for (const w of v.larghezze) expect(existsSync(`public/img/${k}-${w}.${f}`), `${k}-${w}.${f}`).toBe(true);
    }
  });
  it('foto dello studio in AVIF e WebP, attrezzatura in WebP', () => {
    expect(immagine('studio/08').formati).toEqual(['avif', 'webp']);
    expect(immagine('gear/apollo').formati).toEqual(['webp']);
  });
  it('srcset con descrittori di larghezza e sorgente predefinita', () => {
    expect(srcSet('studio/08', 'webp')).toMatch(/^\/img\/studio\/08-640\.webp 640w, \/img\/studio\/08-1080\.webp 1080w/);
    expect(srcPredefinita('studio/08')).toBe('/img/studio/08-1080.webp');
  });
  it('una chiave sconosciuta è un errore esplicito', () => {
    expect(() => immagine('studio/99')).toThrow(/studio\/99/);
  });
});
