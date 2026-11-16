// Calcoli puri del movimento, portati da Nolocation.dc.html (spec §2.5). Nessun accesso al DOM:
// i componenti leggono scroll e tempo e scrivono gli stili, qui c'è solo la matematica.

// <= e >= normalizzano anche lo zero negativo (-0 / corsa quando top è 0).
export const clamp01 = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v);

export const easeInOutCubic = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

/** Un frame a 60 fps: le costanti del prototipo sono tarate su questo passo. */
export const FRAME = 1000 / 60;

/** Smorzamento per un passo di dt ms, equivalente a `fattore` per frame a 60 fps. Il prototipo
    smorzava per frame, così a 120 Hz tutto andava al doppio e a 30 fps a metà. */
const perPasso = (fattore: number, dt: number) => 1 - Math.pow(1 - fattore, dt / FRAME);

/** Il valore letto dallo scroll insegue quello reale con un ritardo: è questo che dà peso al movimento. */
export function insegui(attuale: number, bersaglio: number, fattore = 0.085, soglia = 0.0004, dt = FRAME): number {
  if (!(dt > 0)) return attuale;
  const prossimo = attuale + (bersaglio - attuale) * perPasso(fattore, dt);
  return Math.abs(bersaglio - prossimo) < soglia ? bersaglio : prossimo;
}

/** Avanzamento 0–1 di una sezione alta più della finestra; null se non c'è corsa. */
export function progressoSezione(top: number, altezza: number, finestra: number): number | null {
  const corsa = altezza - finestra;
  return corsa <= 0 ? null : clamp01(-top / corsa);
}

export function passoSequenza(progresso: number, n: number): { passo: number; t: number } {
  const pos = progresso * n;
  const passo = Math.min(n - 1, Math.max(0, Math.floor(pos)));
  return { passo, t: clamp01(pos - passo) };
}

export function scalaFotogramma(indice: number, passo: number, t: number): number {
  return 1.03 + (indice === passo ? t : 1) * 0.055;
}

/** La tenda parte a tempo, non segue lo scroll (PROMPT §8): se ti fermi a metà, non resta a metà schermo. */
export interface StatoTenda { mostrato: number; inAttesa: number; inizio: number | null }
export const DURATA_TENDA = 620;

export function tendaIniziale(passo: number): StatoTenda {
  return { mostrato: passo, inAttesa: passo, inizio: null };
}

export function avanzaTenda(s: StatoTenda, passo: number, ora: number, durata = DURATA_TENDA): { stato: StatoTenda; x: number } {
  let { mostrato, inAttesa, inizio } = s;
  if (passo !== inAttesa) {
    inAttesa = passo; // cambio di bersaglio anche a tenda già in corsa
    if (inizio === null) inizio = ora;
  }
  let x = -101;
  if (inizio !== null) {
    const e = clamp01((ora - inizio) / durata);
    x = -101 + easeInOutCubic(e) * 202;
    if (e >= 0.5) mostrato = inAttesa; // la foto cambia mentre è coperta: mai due foto insieme
    if (e >= 1) { inizio = null; x = -101; mostrato = inAttesa; }
  }
  return { stato: { mostrato, inAttesa, inizio }, x };
}

/** Unica sorgente di velocità dello scroll: la usano sfondo, nastro e sequenza. */
export interface StatoVelocita { y: number; vel: number; verso: 1 | -1 }

// Con dt ≤ 0 (nessun tempo trascorso) gli stati restano quelli: la velocità su un intervallo nullo non esiste.
export function aggiornaVelocita(s: StatoVelocita, y: number, dt = FRAME): StatoVelocita {
  if (!(dt > 0)) return s;
  const grezza = Math.min((Math.abs(y - s.y) * (FRAME / dt)) / 26, 1);
  return { y, vel: s.vel + (grezza - s.vel) * perPasso(0.09, dt), verso: y >= s.y ? 1 : -1 };
}

/** Nastro dei marchi: scorre sempre, accelera con lo scroll e inverte quando risali. */
export function avanzaNastro(x: number, vel: number, verso: 1 | -1, meta: number, dt = FRAME): number {
  if (meta <= 0 || !(dt > 0)) return x;
  let n = x - (0.35 + vel * 5.5) * (dt / FRAME) * (verso === -1 ? -1 : 1);
  if (n <= -meta) n += meta;
  if (n > 0) n -= meta;
  return n;
}

/** Fondo a onde: l'energia sale scrollando e rientra da sola; il bagliore segue la lettura. */
export interface StatoOnde { y: number; energia: number; tempo: number; bagliore: number }

export function ondeIniziali(y: number): StatoOnde {
  return { y, energia: 0.12, tempo: 0, bagliore: 0 };
}

export function avanzaOnde(s: StatoOnde, y: number, altezzaPagina: number, finestra: number, dt = FRAME): StatoOnde {
  if (!(dt > 0)) return s;
  const v = Math.max(0.12, Math.min((Math.abs(y - s.y) * (FRAME / dt)) / 30, 1));
  const energia = s.energia + (v - s.energia) * perPasso(0.07, dt);
  return {
    y,
    energia,
    tempo: s.tempo + (0.0038 + energia * 0.016) * (dt / FRAME),
    bagliore: s.bagliore + (y / Math.max(1, altezzaPagina - finestra) - s.bagliore) * perPasso(0.05, dt),
  };
}

export function parallasseHero(y: number, finestra: number): number | null {
  return y > finestra * 1.3 ? null : y * 0.22;
}

export function inVista(top: number, bottom: number, finestra: number): boolean {
  return top < finestra * 0.94 && bottom > -finestra * 0.2;
}

export const testataPiena = (y: number) => y > 40;
