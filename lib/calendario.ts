import type { Lingua } from '@/content/tipi';

// Calendario della prenotazione (spec §2.6): settimana dal lunedì, date sempre dai componenti
// locali. toISOString convertirebbe in UTC e a mezzanotte darebbe il giorno prima.
export interface Mese { anno: number; mese: number } // mese 0–11
export interface Giorno { giorno: number; data: string; passato: boolean }

const pad2 = (n: number) => String(n).padStart(2, '0');

export function dataIso(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function scostamentoLunedi(anno: number, mese: number): number {
  const g = new Date(anno, mese, 1).getDay();
  return g === 0 ? 6 : g - 1;
}

export function giorniNelMese(anno: number, mese: number): number {
  return new Date(anno, mese + 1, 0).getDate();
}

export function grigliaMese(m: Mese, oggi: Date): { vuoti: number; giorni: Giorno[] } {
  const inizioOggi = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate()).getTime();
  const giorni: Giorno[] = [];
  for (let g = 1; g <= giorniNelMese(m.anno, m.mese); g++) {
    const d = new Date(m.anno, m.mese, g);
    giorni.push({ giorno: g, data: dataIso(d), passato: d.getTime() < inizioOggi });
  }
  return { vuoti: scostamentoLunedi(m.anno, m.mese), giorni };
}

export function spostaMese(m: Mese, delta: number): Mese {
  const d = new Date(m.anno, m.mese + delta, 1);
  return { anno: d.getFullYear(), mese: d.getMonth() };
}

export const meseDi = (d: Date): Mese => ({ anno: d.getFullYear(), mese: d.getMonth() });

export function puoTornareIndietro(m: Mese, oggi: Date): boolean {
  return m.anno > oggi.getFullYear() || (m.anno === oggi.getFullYear() && m.mese > oggi.getMonth());
}

export function formatoData(iso: string): string {
  const [a, m, g] = iso.split('-');
  return `${g}/${m}/${a}`;
}

export function etichettaGiorno(iso: string, lingua: Lingua): string {
  const [a, m, g] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(lingua === 'it' ? 'it-IT' : 'en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(a ?? 1970, (m ?? 1) - 1, g ?? 1));
}

/** Orari ancora prenotabili: per oggi solo quelli non ancora iniziati, per i giorni passati nessuno. */
export function orariPrenotabili(orari: string[], data: string, adesso: Date): string[] {
  const oggi = dataIso(adesso);
  if (data !== oggi) return data < oggi ? [] : orari;
  const minuti = adesso.getHours() * 60 + adesso.getMinutes();
  return orari.filter((o) => {
    const [h, m] = o.split(':').map(Number);
    return (h ?? 0) * 60 + (m ?? 0) > minuti;
  });
}
