// Confronto visivo (spec §5): prototipo e sito fotografati sezione per sezione a 1440×900 e 390×844,
// a movimento assestato, affiancati (a sinistra il prototipo, a destra il sito) con la percentuale
// di pixel diversi. Serve per la revisione, non blocca la CI.
// Prima: npm run build (usa out/). Il prototipo carica React e Babel da unpkg: serve la rete.
// Limite noto: le sezioni più alte della finestra si fotografano oltre il viewport, e lì Chromium perde
// l'emulazione del tocco: i testi "Tocca…" del sito (varianti tocco:) compaiono come "Passa sopra…".
// Li verificano gli e2e (attrezzatura, suono), non questo confronto.
import { existsSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { fotografaSezioni, scorriTutto, serviStatico, SEZIONI, VISTE } from './fotografa.mjs';

const BUNDLE = '../v0-html-nolocation/project';
const SITO = process.env.NOLO_DIST || 'out';
const USCITA = 'test-results/confronto';
const SOGLIA = 24; // differenza per canale oltre la quale un pixel conta come diverso
const SPAZIO = 24;
// Correzioni approvate che cambiano l'impaginazione (spec §2.11, docs/riferimento-prototipo.md), applicate
// anche al prototipo: il campo nome sfora di 32 px, e a 390 la pagina larga 405 px fa rimpicciolire a
// Chrome mobile tutta la vista del 3,7%, falsando ogni confronto su telefono.
const CORREZIONI_PROTOTIPO = 'input, textarea { box-sizing: border-box; }';

if (!existsSync(join(SITO, 'index.html'))) {
  console.error(`[confronto] manca ${SITO}/index.html: esegui prima npm run build`);
  process.exit(1);
}

// Pixel diversi sull'area comune alle due immagini (stessa larghezza: la finestra).
async function differenza(a, b) {
  const [ma, mb] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()]);
  const w = Math.min(ma.width, mb.width);
  const h = Math.min(ma.height, mb.height);
  const grezzo = (f) => sharp(f).extract({ left: 0, top: 0, width: w, height: h }).removeAlpha().raw().toBuffer();
  const [ra, rb] = await Promise.all([grezzo(a), grezzo(b)]);
  let diversi = 0;
  for (let i = 0; i < ra.length; i += 3) {
    if (Math.abs(ra[i] - rb[i]) > SOGLIA || Math.abs(ra[i + 1] - rb[i + 1]) > SOGLIA || Math.abs(ra[i + 2] - rb[i + 2]) > SOGLIA) diversi++;
  }
  return { altezze: [ma.height, mb.height], percentuale: Number(((100 * diversi) / (w * h)).toFixed(1)) };
}

async function affianca(a, b, destinazione) {
  const [ma, mb] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()]);
  await sharp({ create: { width: ma.width + SPAZIO + mb.width, height: Math.max(ma.height, mb.height), channels: 3, background: '#101010' } })
    .composite([{ input: a, left: 0, top: 0 }, { input: b, left: ma.width + SPAZIO, top: 0 }])
    .png()
    .toFile(destinazione);
}

async function fotografa(browser, vista, url, chiave, cartella, pronta, css) {
  const pagina = await browser.newPage({ viewport: vista.viewport, isMobile: vista.mobile, hasTouch: vista.mobile, deviceScaleFactor: 1 });
  try {
    await pagina.goto(url, { waitUntil: 'networkidle' });
    if (pronta) await pagina.waitForSelector(pronta, { timeout: 30_000 });
    if (css) await pagina.addStyleTag({ content: css });
    await pagina.waitForTimeout(2500);
    await scorriTutto(pagina);
    return await fotografaSezioni(pagina, chiave, cartella);
  } finally {
    await pagina.close();
  }
}

await rm(USCITA, { recursive: true, force: true });
const serverPrototipo = await serviStatico(BUNDLE, 3300);
const serverSito = await serviStatico(SITO, 3301);
const browser = await chromium.launch();
const righe = [];
try {
  for (const v of VISTE) {
    const cartelle = { prototipo: join(USCITA, v.nome, 'prototipo'), sito: join(USCITA, v.nome, 'sito') };
    for (const c of Object.values(cartelle)) await mkdir(c, { recursive: true });
    await fotografa(browser, v, 'http://localhost:3300/Nolocation.dc.html', 'prototipo', cartelle.prototipo, '[data-nl-root][data-nl-init="1"]', CORREZIONI_PROTOTIPO);
    await fotografa(browser, v, 'http://localhost:3301/', 'sito', cartelle.sito);
    for (const s of SEZIONI) {
      const a = join(cartelle.prototipo, `${s.nome}.png`);
      const b = join(cartelle.sito, `${s.nome}.png`);
      if (!existsSync(a) || !existsSync(b)) {
        righe.push({ vista: v.nome, sezione: s.nome, nota: existsSync(a) ? 'manca nel sito' : 'manca nel prototipo' });
        continue;
      }
      await affianca(a, b, join(USCITA, v.nome, `${s.nome}.png`));
      righe.push({ vista: v.nome, sezione: s.nome, ...(await differenza(a, b)) });
    }
    console.log(`[confronto] ${v.nome}: ${SEZIONI.length} sezioni`);
  }
} finally {
  await browser.close();
  serverPrototipo.close();
  serverSito.close();
}

const tabella = [
  '| Vista | Sezione | Altezza prototipo | Altezza sito | Pixel diversi |',
  '|---|---|---|---|---|',
  ...righe.map((r) =>
    r.nota
      ? `| ${r.vista} | ${r.sezione} | — | — | ${r.nota} |`
      : `| ${r.vista} | ${r.sezione} | ${r.altezze[0]} | ${r.altezze[1]} | ${r.percentuale}% |`,
  ),
].join('\n');
await writeFile(join(USCITA, 'riepilogo.md'), `${tabella}\n`);
await writeFile(join(USCITA, 'riepilogo.json'), `${JSON.stringify(righe, null, 2)}\n`);
console.log(tabella);
