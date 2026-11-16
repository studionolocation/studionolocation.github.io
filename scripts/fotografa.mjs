// Strumenti comuni per fotografare prototipo e sito (spec §5, confronto visivo).
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const TIPI = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml', '.ico': 'image/x-icon',
};

/** Server statico minimo: /cartella/ → cartella/index.html, come gli host statici con trailingSlash. */
export function serviStatico(radice, porta) {
  const base = resolve(radice);
  const server = createServer(async (req, res) => {
    try {
      let percorso = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
      if (percorso.endsWith('/')) percorso += 'index.html';
      const file = normalize(join(base, percorso));
      if (!file.startsWith(base)) { res.writeHead(403).end(); return; }
      const dati = await readFile(file);
      res.writeHead(200, { 'Content-Type': TIPI[extname(file).toLowerCase()] ?? 'application/octet-stream' });
      res.end(dati);
    } catch {
      res.writeHead(404).end('404');
    }
  });
  return new Promise((ok) => server.listen(porta, () => ok(server)));
}

export const VISTE = [
  { nome: '1440', viewport: { width: 1440, height: 900 }, mobile: false },
  { nome: '390', viewport: { width: 390, height: 844 }, mobile: true },
];

// Le stesse sezioni nei due mondi. Il sito marca ogni sezione con data-sezione.
export const SEZIONI = [
  { nome: '01-hero', prototipo: '#top', sito: '[data-sezione="hero"]' },
  { nome: '02-nastro', prototipo: 'section#top + div', sito: '[data-sezione="nastro"]' },
  { nome: '03-sequenza', prototipo: '#studio', sito: '[data-sezione="sequenza"]', vista: true },
  { nome: '04-come-lavoriamo', prototipo: '[data-screen-label="Come lavoriamo"]', sito: '[data-sezione="come-lavoriamo"]' },
  { nome: '05-servizi', prototipo: '#servizi', sito: '[data-sezione="servizi"]' },
  { nome: '06-sale', prototipo: '[data-screen-label="Le sale"]', sito: '[data-sezione="sale"]' },
  { nome: '07-attrezzatura', prototipo: '#hardware', sito: '[data-sezione="attrezzatura"]' },
  { nome: '08-suono', prototipo: '#suono', sito: '[data-sezione="suono"]' },
  { nome: '09-ospiti', prototipo: '#artisti', sito: '[data-sezione="ospiti"]' },
  { nome: '10-faq', prototipo: '#faq', sito: '[data-sezione="faq"]' },
  { nome: '11-prenota', prototipo: '#prenota', sito: '[data-sezione="prenota"]' },
  { nome: '12-contatti', prototipo: '#contatti', sito: '[data-sezione="contatti"]' },
  { nome: '13-piede', prototipo: 'footer', sito: '[data-sezione="piede"]' },
];

/** Scorre tutta la pagina a passi, così partono tutte le entrate, poi torna in cima. */
export async function scorriTutto(pagina) {
  const altezza = await pagina.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < altezza; y += 400) {
    await pagina.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
    await pagina.waitForTimeout(60);
  }
  await pagina.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await pagina.waitForTimeout(400);
}

/** Fotografa ogni sezione: l'elemento intero, oppure la finestra per la sequenza alta quattro schermi. */
export async function fotografaSezioni(pagina, chiave, cartella) {
  const misure = {};
  for (const s of SEZIONI) {
    const el = pagina.locator(s[chiave]).first();
    if (!(await el.count())) { misure[s.nome] = null; continue; }
    await el.evaluate((n) => n.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await pagina.waitForTimeout(1600);
    const box = await el.boundingBox();
    misure[s.nome] = box && { altezza: Math.round(box.height), larghezza: Math.round(box.width) };
    const file = join(cartella, `${s.nome}.png`);
    if (s.vista) await pagina.screenshot({ path: file });
    else await el.screenshot({ path: file, animations: 'disabled' });
  }
  return misure;
}
