import manifest from '@/lib/immagini.generato.json';

// Varianti generate da scripts/immagini.mjs (spec §2.7).
export interface VoceImmagine {
  hash: string;
  larghezza: number;
  altezza: number;
  larghezze: number[];
  formati: ('avif' | 'webp')[];
}

const immagini = manifest.immagini as Record<string, VoceImmagine>;

export function immagine(chiave: string): VoceImmagine {
  const v = immagini[chiave];
  if (!v) throw new Error(`Immagine mancante nel manifest: ${chiave} (esegui npm run immagini)`);
  return v;
}

export function srcSet(chiave: string, formato: 'avif' | 'webp'): string {
  return immagine(chiave).larghezze.map((w) => `/img/${chiave}-${w}.${formato} ${w}w`).join(', ');
}

/** Sorgente per i browser che ignorano srcset: la seconda larghezza, o l'unica. */
export function srcPredefinita(chiave: string): string {
  const { larghezze } = immagine(chiave);
  const w = larghezze[Math.min(1, larghezze.length - 1)];
  return `/img/${chiave}-${w}.webp`;
}
