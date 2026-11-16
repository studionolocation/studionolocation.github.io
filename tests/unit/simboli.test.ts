import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Simboli con una variante emoji (emoji-variation-sequences di Unicode): Geist non li contiene, e su iOS
// il ripiego può essere l'emoji a colori. U+FE0E subito dopo chiede la forma di testo.
const CON_VARIANTE = /[↔-↙↩↪▶◀➡⬅-⬇✔✖]/;
const TESTO = '︎';

function file(dir: string, estensione: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? file(join(dir, d.name), estensione) : d.name.endsWith(estensione) ? [join(dir, d.name)] : [],
  );
}

// Nel sorgente il selettore può esserci come carattere o come sequenza di escape.
function senzaSelettore(testo: string): string[] {
  const trovati: string[] = [];
  for (let i = 0; i < testo.length; i++) {
    const c = testo[i] ?? '';
    if (!CON_VARIANTE.test(c)) continue;
    const dopo = testo.slice(i + 1, i + 7);
    if (!dopo.startsWith(TESTO) && !dopo.startsWith('\\uFE0E')) trovati.push(`${c} in "${testo.slice(Math.max(0, i - 20), i + 1)}"`);
  }
  return trovati;
}

describe('simboli', () => {
  it('nei contenuti e nei componenti i simboli con variante emoji chiedono la forma di testo', () => {
    const errati = [
      ...file('content', '.json').flatMap((f) => senzaSelettore(readFileSync(f, 'utf8')).map((e) => `${f}: ${e}`)),
      ...file('components', '.tsx').flatMap((f) =>
        senzaSelettore(readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')).map((e) => `${f}: ${e}`),
      ),
    ];
    expect(errati).toEqual([]);
  });
});
