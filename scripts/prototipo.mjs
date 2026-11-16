// Fotografa Nolocation.dc.html (il bundle accanto al progetto) a 1440×900 e 390×844.
// La runtime di Claude Design carica React e Babel da unpkg: serve la rete.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { fotografaSezioni, scorriTutto, serviStatico, VISTE } from './fotografa.mjs';

const BUNDLE = '../v0-html-nolocation/project';
const PORTA = 3300;
const USCITA = 'test-results/prototipo';

const server = await serviStatico(BUNDLE, PORTA);
const browser = await chromium.launch();
try {
  for (const v of VISTE) {
    const cartella = `${USCITA}/${v.nome}`;
    await mkdir(cartella, { recursive: true });
    const pagina = await browser.newPage({ viewport: v.viewport, isMobile: v.mobile, hasTouch: v.mobile, deviceScaleFactor: 1 });
    await pagina.goto(`http://localhost:${PORTA}/Nolocation.dc.html`, { waitUntil: 'networkidle' });
    await pagina.waitForSelector('[data-nl-root][data-nl-init="1"]', { timeout: 30_000 });
    await pagina.waitForTimeout(2500);
    await scorriTutto(pagina);
    const misure = await fotografaSezioni(pagina, 'prototipo', cartella);
    misure.dettagli = await pagina.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const r = (el) => (el ? { w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) } : null);
      return {
        hero: r(q('#top')),
        h1: getComputedStyle(q('#top h1')).fontSize,
        boxCalendario: r(q('[data-cal-grid]')?.parentElement),
        campoNome: r(q('[data-bk="nome"]')),
        colonnaModulo: r(q('[data-bk="nome"]')?.parentElement),
        pulsanteLingua: getComputedStyle(q('[data-lang="it"]')).fontSize,
        canvasOnda: r(q('[data-wave]')),
      };
    });
    await writeFile(`${cartella}/misure.json`, JSON.stringify(misure, null, 2));
    await pagina.close();
    console.log(`[prototipo] ${v.nome}: ${Object.keys(misure).length - 1} sezioni`);
  }
} finally {
  await browser.close();
  server.close();
}
