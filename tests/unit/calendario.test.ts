import { describe, expect, it } from 'vitest';
import {
  orariPrenotabili,
  dataIso, etichettaGiorno, formatoData, giorniNelMese, grigliaMese, puoTornareIndietro, scostamentoLunedi, spostaMese,
} from '@/lib/calendario';

describe('calendario', () => {
  it('la settimana parte dal lunedì', () => {
    expect(scostamentoLunedi(2026, 8)).toBe(1);  // 1 settembre 2026: martedì
    expect(scostamentoLunedi(2026, 10)).toBe(6); // 1 novembre 2026: domenica
  });
  it('giorni del mese, bisestili compresi', () => {
    expect(giorniNelMese(2026, 1)).toBe(28);
    expect(giorniNelMese(2028, 1)).toBe(29);
    expect(giorniNelMese(2026, 8)).toBe(30);
  });
  it('i giorni prima di oggi sono passati, oggi no', () => {
    const { vuoti, giorni } = grigliaMese({ anno: 2026, mese: 8 }, new Date(2026, 8, 28, 15, 0));
    expect(vuoti).toBe(1);
    expect(giorni).toHaveLength(30);
    expect(giorni[26]).toEqual({ giorno: 27, data: '2026-09-27', passato: true });
    expect(giorni[27]).toEqual({ giorno: 28, data: '2026-09-28', passato: false });
  });
  it('la data ISO usa i componenti locali, anche a mezzanotte nel giorno del cambio d’ora', () => {
    expect(dataIso(new Date(2026, 2, 29, 0, 30))).toBe('2026-03-29');
    expect(dataIso(new Date(2026, 2, 29, 23, 59))).toBe('2026-03-29');
    expect(dataIso(new Date(2026, 9, 25, 0, 5))).toBe('2026-10-25');
  });
  it('spostamento dei mesi a cavallo d’anno', () => {
    expect(spostaMese({ anno: 2026, mese: 11 }, 1)).toEqual({ anno: 2027, mese: 0 });
    expect(spostaMese({ anno: 2027, mese: 0 }, -1)).toEqual({ anno: 2026, mese: 11 });
  });
  it('non si torna a mesi già passati', () => {
    const oggi = new Date(2026, 8, 28);
    expect(puoTornareIndietro({ anno: 2026, mese: 8 }, oggi)).toBe(false);
    expect(puoTornareIndietro({ anno: 2026, mese: 9 }, oggi)).toBe(true);
    expect(puoTornareIndietro({ anno: 2027, mese: 0 }, oggi)).toBe(true);
  });
  it('formati per il riepilogo e per i lettori di schermo', () => {
    expect(formatoData('2026-10-02')).toBe('02/10/2026');
    const it = etichettaGiorno('2026-09-29', 'it');
    expect(it).toMatch(/martedì/);
    expect(it).toMatch(/settembre/);
    expect(etichettaGiorno('2026-09-29', 'en')).toMatch(/Tuesday.*29.*September.*2026/);
  });
});

// Revisione: oggi alle 21 si potevano chiedere le 10. Per oggi restano solo gli orari non ancora iniziati.
describe('orari prenotabili', () => {
  const SLOT = ['10:00', '14:00', '15:00', '22:00'];
  const adesso = new Date(2026, 9, 2, 14, 30);
  it('oggi solo gli orari non ancora iniziati', () => {
    expect(orariPrenotabili(SLOT, '2026-10-02', adesso)).toEqual(['15:00', '22:00']);
  });
  it('un orario che inizia adesso è già passato', () => {
    expect(orariPrenotabili(SLOT, '2026-10-02', new Date(2026, 9, 2, 15, 0))).toEqual(['22:00']);
  });
  it('nei giorni futuri tutti, in quelli passati nessuno', () => {
    expect(orariPrenotabili(SLOT, '2026-10-03', adesso)).toEqual(SLOT);
    expect(orariPrenotabili(SLOT, '2026-10-01', adesso)).toEqual([]);
  });
  it('dopo l’ultimo orario, oggi non resta niente', () => {
    expect(orariPrenotabili(SLOT, '2026-10-02', new Date(2026, 9, 2, 22, 5))).toEqual([]);
  });
});

// I test del cambio d'ora hanno senso solo nel fuso dello studio: vitest.config.ts lo fissa.
describe('fuso dei test', () => {
  it('è quello di Milano, con l’ora legale dal 29 marzo 2026', () => {
    expect(new Date(2026, 2, 28, 12).getTimezoneOffset()).toBe(-60);
    expect(new Date(2026, 2, 29, 12).getTimezoneOffset()).toBe(-120);
  });
});
