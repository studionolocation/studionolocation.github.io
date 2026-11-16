// Pipeline immagini (spec §2.7): da media/ a public/img/ in AVIF e WebP a più larghezze, più le
// immagini derivate dal marchio: public/og.jpg (anteprime social) e app/apple-icon.png.
// Ricodifica solo ciò che è cambiato: il manifest tiene l'hash di ogni originale insieme alla sua ricetta
// (larghezze, formati, qualità, fondo). Le varianti sono in git: di norma la build sull'hosting non
// codifica nulla e non carica nemmeno sharp, quindi non dipende dal suo binario nativo.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RADICE = process.cwd();
const MANIFEST = join(RADICE, 'lib', 'immagini.generato.json');
const VERSIONE = 1; // da incrementare per ricodificare tutto
const GRUPPI = [
  { cartella: 'studio', larghezze: [640, 1080, 1600, 2400], formati: ['avif', 'webp'] },
  { cartella: 'gear', larghezze: [480, 960], formati: ['webp'] },
];
const QUALITA = { avif: { quality: 55, effort: 4 }, webp: { quality: 78, effort: 4 } };
const FONDO_PRODOTTI = '#e0e2df'; // grigio del marchio, fondo dei pannelli attrezzatura
const FONDO = '#262425';
const TESTO = '#E0E2DF';
const ACCENTO = '#7D2A40';

let modulo = null;
const sharp = async () => (modulo ??= (await import('sharp')).default);

const precedente = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : { versione: 0, immagini: {} };
const manifest = { versione: VERSIONE, immagini: {}, derivate: {} };
let codificate = 0;
const hashDi = (...parti) => {
  const h = createHash('sha256');
  for (const p of parti) h.update(p);
  return h.digest('hex').slice(0, 16);
};
// Cambiare qualità, larghezze, formati o fondo cambia l'hash, quindi ricodifica senza toccare VERSIONE.
const ricetta = (g) =>
  JSON.stringify({ larghezze: g.larghezze, formati: g.formati, qualita: g.formati.map((f) => QUALITA[f]), fondo: g.cartella === 'gear' ? FONDO_PRODOTTI : null });
// I tracciati dei file SVG del cliente: niente trasformazioni né fill, il colore lo scegliamo qui.
const tracciati = (svg) => [...svg.toString().matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join('');

for (const g of GRUPPI) {
  const dir = join(RADICE, 'media', g.cartella);
  if (!existsSync(dir)) continue;
  const uscita = join(RADICE, 'public', 'img', g.cartella);
  mkdirSync(uscita, { recursive: true });

  for (const file of readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort()) {
    const nome = file.replace(/\.[^.]+$/, '');
    const chiave = `${g.cartella}/${nome}`;
    const sorgente = readFileSync(join(dir, file));
    const hash = hashDi(sorgente, ricetta(g));
    const percorsoDi = (w, f) => join(uscita, `${nome}-${w}.${f}`);

    // Niente di cambiato: dimensioni dal manifest, nessuna lettura con sharp.
    const vecchia = precedente.immagini[chiave];
    if (precedente.versione === VERSIONE && vecchia?.hash === hash && vecchia.larghezze.every((w) => vecchia.formati.every((f) => existsSync(percorsoDi(w, f))))) {
      manifest.immagini[chiave] = vecchia;
      continue;
    }

    const s = await sharp();
    const meta = await s(sorgente).metadata();
    const ruotata = (meta.orientation ?? 1) >= 5; // EXIF 5–8: larghezza e altezza scambiate
    const larghezza = ruotata ? meta.height : meta.width;
    const altezza = ruotata ? meta.width : meta.height;
    const larghezze = [...new Set(g.larghezze.map((w) => Math.min(w, larghezza)))].sort((a, b) => a - b);
    manifest.immagini[chiave] = { hash, larghezza, altezza, larghezze, formati: g.formati };

    for (const w of larghezze) {
      for (const f of g.formati) {
        // rotate() applica l'orientamento EXIF; sharp non copia i metadati, quindi niente GPS in uscita.
        let immagine = s(sorgente).rotate().resize({ width: w, withoutEnlargement: true });
        if (g.cartella === 'gear') immagine = immagine.flatten({ background: FONDO_PRODOTTI });
        await immagine.toFormat(f, QUALITA[f]).toFile(percorsoDi(w, f));
        codificate++;
      }
    }
    console.log(`[immagini] ${chiave}: ${larghezze.join(', ')} px`);
  }
}

// Immagini derivate: si rifanno quando cambia un ingrediente, la loro versione o VERSIONE. Solo tracciati
// vettoriali, niente testo: i font di sistema cambierebbero il risultato da una macchina all'altra.
const DERIVATE = [
  {
    nome: 'og',
    versione: 2, // da incrementare quando cambia la composizione
    destinazione: join(RADICE, 'public', 'og.jpg'),
    ingredienti: ['media/studio/08.jpg', 'media/logo-mark.svg', 'media/logo-wordmark.svg'],
    // Come l'hero: la foto del banco scurita, il logotipo chiaro in basso e il marchio vinaccia accanto.
    async crea([foto, marchio, logotipo], destinazione) {
      const scala = 760 / 924.52;
      const alto = 630 - 64 - Math.round(179.58 * scala); // margine di 64 px anche sotto la riga STUDIO
      const sopra = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
        <defs><linearGradient id="s" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="${FONDO}" stop-opacity=".94"/>
          <stop offset=".5" stop-color="${FONDO}" stop-opacity=".45"/>
          <stop offset="1" stop-color="${FONDO}" stop-opacity=".2"/>
        </linearGradient></defs>
        <rect width="1200" height="630" fill="${FONDO}" fill-opacity=".35"/>
        <rect width="1200" height="630" fill="url(#s)"/>
        <g transform="translate(64 ${alto}) scale(${scala})" fill="${TESTO}">${tracciati(logotipo)}</g>
        <g transform="translate(${64 + 760 + 30} ${alto}) scale(${(150 * scala) / 146.64})" fill="${ACCENTO}">${tracciati(marchio)}</g>
      </svg>`;
      const s = await sharp();
      await s(foto)
        .rotate()
        .resize(1200, 630, { fit: 'cover' })
        .composite([{ input: Buffer.from(sopra) }])
        .jpeg({ quality: 82, mozjpeg: true })
        .toFile(destinazione);
    },
  },
  {
    nome: 'apple-icon',
    versione: 1,
    destinazione: join(RADICE, 'app', 'apple-icon.png'),
    ingredienti: ['media/logo-mark.svg'],
    // iOS arrotonda da sé gli angoli e vuole un'icona opaca.
    async crea([marchio], destinazione) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
        <rect width="180" height="180" fill="${FONDO}"/>
        <g transform="translate(40 40) scale(${100 / 146.64})" fill="${TESTO}">${tracciati(marchio)}</g>
      </svg>`;
      const s = await sharp();
      await s(Buffer.from(svg)).flatten({ background: FONDO }).png().toFile(destinazione);
    },
  },
];

for (const d of DERIVATE) {
  const percorsi = d.ingredienti.map((p) => join(RADICE, p));
  if (!percorsi.every((p) => existsSync(p))) continue;
  const dati = percorsi.map((p) => readFileSync(p));
  const hash = hashDi(String(VERSIONE), String(d.versione), ...dati);
  manifest.derivate[d.nome] = hash;
  if (precedente.derivate?.[d.nome] === hash && existsSync(d.destinazione)) continue;
  await d.crea(dati, d.destinazione);
  codificate++;
  console.log(`[immagini] ${d.nome}`);
}

writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`[immagini] ${Object.keys(manifest.immagini).length} immagini, ${codificate} varianti codificate${modulo ? '' : ', sharp non caricato'}`);
