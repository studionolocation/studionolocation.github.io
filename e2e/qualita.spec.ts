import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PAGINE = ['/', '/en/', '/privacy/'];

// Scorre tutta la pagina a passi, per far scattare rivelazioni e caricamenti pigri.
async function percorri(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.8) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 60));
    }
  });
}

// Quanto la pagina deborda in orizzontale e, se deborda, quali elementi escono.
const trabocco = (page: Page) =>
  page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const eccesso = document.documentElement.scrollWidth - w;
    const fuori = eccesso > 0
      ? [...document.querySelectorAll('body *')]
          .filter((e) => e.getBoundingClientRect().right > w + 1)
          .slice(0, 6)
          .map((e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}.${[...e.classList].slice(0, 3).join('.')}`)
      : [];
    return { eccesso, fuori };
  });

test.describe('qualità', () => {
  for (const percorso of PAGINE) {
    // Sullo stato finale, senza animazioni: un elemento a metà dissolvenza falserebbe il contrasto.
    test(`nessuna violazione axe seria o critica su ${percorso}`, async ({ page }, info) => {
      test.skip(!info.project.name.endsWith('-rm'), 'axe gira sui progetti a movimento ridotto');
      await page.goto(percorso);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const gravi = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(gravi.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }

  test('metadati della home: canonical, hreflang, Open Graph, icone', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Nolocation Studio · Studio di registrazione a Milano');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://nolocation.test/');
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://nolocation.test/en/');
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', 'https://nolocation.test/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://nolocation.test/og.jpg');
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'it_IT');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#262425');
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  });

  test('la home inglese ha canonical e Open Graph propri', async ({ page }) => {
    await page.goto('/en/');
    await expect(page).toHaveTitle('Nolocation Studio · Recording studio in Milan');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://nolocation.test/en/');
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'en_GB');
  });

  // In Tailwind 4 scale-* e rotate-* usano le proprietà scale e rotate: una transizione su "transform" non
  // le anima, e lo zoom delle sale scattava di colpo invece di scorrere come nel prototipo.
  test('passando sulle sale lo zoom è animato, e con movimento ridotto non c’è', async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('desktop'), 'col mouse');
    await page.goto('/');
    const sala = page.locator('[data-sala]').first();
    await sala.scrollIntoViewIfNeeded();
    const scala = () => sala.locator('img').evaluate((el) => Number(getComputedStyle(el).scale === 'none' ? 1 : getComputedStyle(el).scale));
    await sala.hover();
    if (info.project.name.endsWith('-rm')) {
      await page.waitForTimeout(1300);
      expect(await scala()).toBe(1);
      const play = page.locator('[data-play]');
      await play.hover();
      await page.waitForTimeout(400);
      expect(await play.evaluate((el) => getComputedStyle(el).scale)).toMatch(/^(none|1)$/);
      // transition-none di Tailwind spegne le proprietà animate, non la durata.
      expect(await page.locator('[data-faq-segno]').first().evaluate((el) => getComputedStyle(el).transitionProperty)).toBe('none');
    } else {
      await page.waitForTimeout(120);
      const intanto = await scala();
      expect(intanto).toBeGreaterThan(1);
      expect(intanto).toBeLessThan(1.039);
    }
  });

  // Spec §5, ancore di navigazione: nessun link verso una sezione che non c'è (per esempio col player spento).
  test('ogni ancora della pagina porta a un elemento che esiste', async ({ page }) => {
    for (const percorso of ['/', '/en/', '/privacy/']) {
      await page.goto(percorso);
      const mancanti = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')]
          .map((a) => new URL(a.href))
          .filter((u) => u.origin === location.origin && u.pathname === location.pathname && u.hash.length > 1)
          .map((u) => decodeURIComponent(u.hash.slice(1)))
          .filter((id) => !document.getElementById(id)),
      );
      expect(mancanti, percorso).toEqual([]);
    }
  });

  test('dati strutturati LocalBusiness senza prezzi', async ({ page }) => {
    await page.goto('/');
    const grezzo = await page.locator('script[type="application/ld+json"]').textContent();
    const dati = JSON.parse(grezzo ?? '{}');
    expect(dati['@type']).toBe('LocalBusiness');
    expect(dati.address.streetAddress).toBe('Via Luigi Cislaghi 26');
    expect(dati.sameAs).toContain('https://www.instagram.com/nolocation.studio/');
    expect(dati.telephone).toBe('+390000000000');
    expect(JSON.stringify(dati)).not.toMatch(/price|offers/i);
  });

  test('sitemap e robots', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('<loc>https://nolocation.test/</loc>');
    expect(sitemap).toContain('<loc>https://nolocation.test/en/</loc>');
    expect(sitemap).not.toContain('privacy');
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Sitemap: https://nolocation.test/sitemap.xml');
  });

  test('scorrendo tutta la pagina nessuna richiesta a terze parti e nessun errore', async ({ page }) => {
    const esterne: string[] = [];
    const errori: string[] = [];
    page.on('request', (r) => {
      const u = r.url();
      if (/^https?:/.test(u) && !u.startsWith('http://localhost')) esterne.push(u);
    });
    page.on('console', (m) => { if (m.type() === 'error') errori.push(m.text()); });
    page.on('pageerror', (e) => errori.push(e.message));
    await page.goto('/');
    await percorri(page);
    await page.waitForTimeout(800);
    expect(esterne).toEqual([]);
    expect(errori).toEqual([]);
  });

  // Il design usa filetti da 1 px: 3 px è lo spessore "medium" del browser, cioè un lato acceso per sbaglio.
  for (const percorso of ['/', '/privacy/']) {
    test(`nessun bordo con lo spessore predefinito del browser su ${percorso}`, async ({ page }) => {
      await page.goto(percorso);
      await percorri(page);
      const spessi = await page.evaluate(() => {
        const lati = ['Top', 'Right', 'Bottom', 'Left'] as const;
        const trovati: string[] = [];
        for (const e of document.querySelectorAll('body *')) {
          const s = getComputedStyle(e);
          const lato = lati.find((l) => s[`border${l}Style`] !== 'none' && parseFloat(s[`border${l}Width`]) >= 3);
          if (lato) trovati.push(`${e.tagName.toLowerCase()}.${[...e.classList].slice(0, 4).join('.')} (${lato})`);
        }
        return trovati;
      });
      expect(spessi.slice(0, 12), `${spessi.length} elementi`).toEqual([]);
    });
  }

  test('nessuno scorrimento orizzontale, anche a 320 px sul telefono', async ({ page }, info) => {
    await page.goto('/');
    await percorri(page);
    const r = await trabocco(page);
    expect(r.eccesso, r.fuori.join(', ')).toBeLessThanOrEqual(0);
    if (info.project.name.startsWith('desktop')) return;
    await page.setViewportSize({ width: 320, height: 640 });
    await page.waitForTimeout(300);
    const stretto = await trabocco(page);
    expect(stretto.eccesso, stretto.fuori.join(', ')).toBeLessThanOrEqual(0);
  });

  // Spec §5: CLS ≤ 0,05. Chi arriva da Instagram tocca subito "Prenota": la prima schermata non deve saltare.
  test('la prima schermata non salta durante il caricamento (CLS ≤ 0,05)', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((lista) => {
        for (const e of lista.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    console.log(`[cls] ${test.info().project.name}: ${cls.toFixed(3)}`);
    expect(cls).toBeLessThanOrEqual(0.05);
  });

  // Misurati 471 KB (Pixel 7) e 627 KB (iPhone a 3x): 1 MB lascia margine e ferma le regressioni.
  test('primo caricamento del telefono sotto 1 MB', async ({ page }, info) => {
    test.skip(info.project.name.startsWith('desktop'), 'solo telefono');
    await page.goto('/', { waitUntil: 'networkidle' });
    const byte = await page.evaluate(() =>
      [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].reduce(
        (s, e) => s + ((e as PerformanceResourceTiming).encodedBodySize || 0),
        0,
      ),
    );
    console.log(`[peso] ${info.project.name}: ${(byte / 1024).toFixed(0)} KB`);
    expect(byte).toBeLessThan(1024 * 1024);
  });
});
