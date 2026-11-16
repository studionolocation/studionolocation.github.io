import { describe, expect, it } from 'vitest';
import { attrezzatura, ospiti, privacy, sito, testi, tracce, vociMenu } from '@/lib/contenuti';

type Voce = [percorso: string, valore: unknown];

// Raccoglie ogni stringa e ogni coppia { it, en } di tutti i contenuti.
function visita(valore: unknown, percorso: string, stringhe: Voce[], coppie: [string, Record<string, unknown>][]) {
  if (typeof valore === 'string') { stringhe.push([percorso, valore]); return; }
  if (Array.isArray(valore)) { valore.forEach((v, i) => visita(v, `${percorso}[${i}]`, stringhe, coppie)); return; }
  if (valore && typeof valore === 'object') {
    const o = valore as Record<string, unknown>;
    if ('it' in o || 'en' in o) coppie.push([percorso, o]);
    for (const k of Object.keys(o)) visita(o[k], `${percorso}.${k}`, stringhe, coppie);
  }
}

const stringhe: Voce[] = [];
const coppie: [string, Record<string, unknown>][] = [];
visita({ testi, attrezzatura, ospiti, tracce, sito, privacy }, 'c', stringhe, coppie);

const pieno = (v: unknown) => typeof v === 'string' && v.trim() !== '';
const lato = (v: unknown) => pieno(v) || (Array.isArray(v) && v.length > 0 && v.every(pieno));
// Campi lasciati vuoti di proposito finché lo studio non li fornisce (spec §4.3).
const VUOTI_AMMESSI = new Set(['c.sito.whatsapp', 'c.sito.url']);
// Spec D6: nessun riferimento a soldi sul sito.
const ECONOMICI = /€|\bprezz\w*|\btariff\w*|\bpagament\w*|\bsald[oi]\b|\brimbors\w*|\bfattur\w*|\biva\b|\bprices?\b|\bpayments?\b|\brefunds?\b|\binvoic\w*|\bvat\b/i;

describe('contenuti', () => {
  it('ogni coppia bilingue ha italiano e inglese pieni, e gli elenchi hanno la stessa lunghezza', () => {
    const difettose = coppie
      .filter(([, o]) => !lato(o.it) || !lato(o.en) || (Array.isArray(o.it) && (o.it as unknown[]).length !== (o.en as unknown[]).length))
      .map(([p]) => p);
    expect(difettose).toEqual([]);
  });

  it('nessuna stringa vuota oltre ai campi da fornire', () => {
    expect(stringhe.filter(([p, s]) => !pieno(s) && !VUOTI_AMMESSI.has(p)).map(([p]) => p)).toEqual([]);
  });

  it('nessun termine economico', () => {
    expect(stringhe.filter(([, s]) => ECONOMICI.test(String(s))).map(([p, s]) => `${p}: ${s}`)).toEqual([]);
  });

  it('17 voci di attrezzatura con categoria valida e id unici', () => {
    expect(attrezzatura).toHaveLength(17);
    expect(new Set(attrezzatura.map((v) => v.id)).size).toBe(17);
    for (const v of attrezzatura) expect(['conv', 'pre', 'mic', 'mon']).toContain(v.categoria);
  });

  it('7 ospiti con id Spotify validi', () => {
    expect(ospiti).toHaveLength(7);
    for (const o of ospiti) expect(o.spotifyId).toMatch(/^[0-9A-Za-z]{22}$/);
  });

  it('struttura attesa: 4 passi, 4 servizi, 6 FAQ, 4 tracce, 12 slot crescenti', () => {
    expect(testi.sequenza.passi).toHaveLength(4);
    expect(testi.servizi.voci).toHaveLength(4);
    expect(testi.faq.voci).toHaveLength(6);
    expect(tracce).toHaveLength(4);
    for (const t of tracce) { expect(t.durata).toBeGreaterThan(0); expect(Number.isInteger(t.seme)).toBe(true); }
    expect(sito.slotFissi).toHaveLength(12);
    for (const s of sito.slotFissi) expect(s).toMatch(/^\d{2}:00$/);
    expect([...sito.slotFissi].sort()).toEqual(sito.slotFissi);
  });

  it('contatti validi', () => {
    expect(sito.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
    expect(sito.instagram.url).toMatch(/^https:\/\//);
  });

  it('valori ammessi dove il JSON non può vincolare il tipo', () => {
    for (const s of testi.prenotazione.servizi) expect(['registrazione', 'mix_master', 'produzione', 'affitto_sala']).toContain(s.valore);
    expect(['onde', 'spento']).toContain(sito.sfondo);
  });
});

// Revisione: con il player spento restava "Suono" nel menu, verso un id che non esiste (spec §4.2).
describe('menu della testata', () => {
  const menu = testi.testata.menu;
  it('con tutte le sezioni accese ci sono tutte le voci', () => {
    expect(vociMenu(menu, { suono: { visibile: true }, ospiti: { visibile: true } })).toEqual(menu);
  });
  it('spegnere il player toglie la voce Suono', () => {
    const hrefs = vociMenu(menu, { suono: { visibile: false }, ospiti: { visibile: true } }).map((v) => v.href);
    expect(hrefs).not.toContain('#suono');
    expect(hrefs).toHaveLength(menu.length - 1);
  });
});
