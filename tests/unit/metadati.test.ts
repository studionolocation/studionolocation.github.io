import { describe, expect, it } from 'vitest';
import { metadatiPagina } from '@/lib/metadati';

const HOME = { it: '/', en: '/en/' };

describe('metadati', () => {
  it('senza dominio: titolo e descrizione, nessun URL assoluto', () => {
    const m = metadatiPagina({ lingua: 'it', percorsi: HOME, url: '' });
    expect(m.title).toBe('Nolocation Studio · Studio di registrazione a Milano');
    expect(m.description).toMatch(/^Studio di registrazione a Milano\./);
    expect(m.metadataBase).toBeUndefined();
    expect(m.alternates).toBeUndefined();
    expect(m.openGraph).toBeUndefined();
  });

  it('con dominio: canonical, hreflang it/en/x-default e Open Graph nella lingua della pagina', () => {
    const m = metadatiPagina({ lingua: 'en', percorsi: HOME, url: 'https://nolocation.test' });
    expect(m.metadataBase?.toString()).toBe('https://nolocation.test/');
    expect(m.alternates).toEqual({ canonical: '/en/', languages: { it: '/', en: '/en/', 'x-default': '/' } });
    expect(m.openGraph).toMatchObject({ locale: 'en_GB', url: '/en/', title: 'Nolocation Studio · Recording studio in Milan' });
  });

  it('le pagine da non indicizzare lo dicono ai motori', () => {
    const m = metadatiPagina({ lingua: 'it', percorsi: { it: '/privacy/', en: '/en/privacy/' }, indicizza: false, url: '' });
    expect(m.robots).toEqual({ index: false, follow: true });
  });
});
