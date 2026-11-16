// Consenso agli embed di terze parti (spec §2.10): una scelta per fornitore, solo nel browser.
export type Fornitore = 'spotify' | 'google';
export interface Archivio { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

const chiave = (f: Fornitore) => `nolocation:consenso:${f}`;

export function haConsenso(f: Fornitore, archivio: Archivio | null): boolean {
  try { return archivio?.getItem(chiave(f)) === 'si'; } catch { return false; }
}

export function salvaConsenso(f: Fornitore, archivio: Archivio | null): void {
  try { archivio?.setItem(chiave(f), 'si'); } catch { /* storage bloccato: la scelta vale solo per questa visita */ }
}

export function rimuoviConsenso(f: Fornitore, archivio: Archivio | null): void {
  try { archivio?.removeItem(chiave(f)); } catch { /* storage bloccato: non c'era niente di salvato */ }
}

export function archivioBrowser(): Archivio | null {
  try { return typeof window === 'undefined' ? null : window.localStorage; } catch { return null; }
}

/** Store condiviso dalle anteprime: un clic avvisa tutte; se lo storage manca, la scelta resta in memoria. */
export function creaStoreConsenso(archivio: () => Archivio | null) {
  const inMemoria = new Set<Fornitore>();
  const ascoltatori = new Set<() => void>();
  return {
    iscrivi(f: () => void) { ascoltatori.add(f); return () => { ascoltatori.delete(f); }; },
    ha: (f: Fornitore) => inMemoria.has(f) || haConsenso(f, archivio()),
    consenti(f: Fornitore) {
      inMemoria.add(f);
      salvaConsenso(f, archivio());
      ascoltatori.forEach((a) => a());
    },
    /** Revocare è facile quanto consentire (GDPR art. 7.3): le anteprime tornano al posto degli embed. */
    revoca(f: Fornitore) {
      inMemoria.delete(f);
      rimuoviConsenso(f, archivio());
      ascoltatori.forEach((a) => a());
    },
  };
}
