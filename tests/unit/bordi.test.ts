import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Senza preflight lo spessore iniziale dei bordi è "medium" (3 px): border-solid su un bordo di un
// solo lato accende anche gli altri tre, nel colore del testo. border-t e simili sono già solid da
// soli (--tw-border-style vale solid), quindi border-solid serve solo, al più, col bordo pieno.
function sorgenti(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? sorgenti(join(dir, d.name)) : d.name.endsWith('.tsx') ? [join(dir, d.name)] : [],
  );
}

// Le classi attorno a ogni border-solid, fino al primo delimitatore di stringa o di interpolazione:
// vale anche dentro i template literal con virgolette o ${…} al loro interno.
function contesti(testo: string): string[] {
  return [...testo.matchAll(/\bborder-solid\b/g)].map((m) => {
    let inizio = m.index;
    while (inizio > 0 && !`"'\`}`.includes(testo[inizio - 1] ?? '')) inizio--;
    let fine = m.index;
    while (fine < testo.length && !`"'\`$`.includes(testo[fine] ?? '')) fine++;
    return testo.slice(inizio, fine).trim();
  });
}

describe('bordi', () => {
  it('trova le classi anche nei template literal', () => {
    expect(contesti('`mt-1 border-t border-solid ${a ? \'x\' : \'y\'}`')).toEqual(['mt-1 border-t border-solid']);
  });

  it('border-solid compare solo insieme al bordo pieno', () => {
    const errati: string[] = [];
    for (const f of [...sorgenti('components'), ...sorgenti('app')]) {
      for (const classi of contesti(readFileSync(f, 'utf8'))) {
        if (!classi.split(/\s+/).includes('border')) errati.push(`${f}: ${classi}`);
      }
    }
    expect(errati).toEqual([]);
  });
});
