import { describe, expect, it, vi } from 'vitest';
import { testoRichiesta, urlEmail, urlWhatsApp } from '@/lib/prenotazione/messaggio';
import { creaServizio } from '@/lib/prenotazione/servizio';
import { creaServizioSpaziora } from '@/lib/prenotazione/spaziora';
import type { Richiesta } from '@/lib/prenotazione/tipi';
import { bozzaVuota, consentiInvio, emailValida, nomeValido, normalizzaTelefono, numeroStudio, puoInviare, richiestaDa } from '@/lib/prenotazione/validazione';
import { modalitaPrenotazioni } from '@/lib/sito';

const SLOT = ['10:00', '11:00'];
const richiesta: Richiesta = {
  data: '2026-10-02', ora: '15:00', nome: 'Mario Rossi', telefono: '+393331234567',
  email: null, servizio: 'mix_master', note: 'R&B #1 — ça va? 🎤\nseconda riga', lingua: 'it',
};

describe('validazione', () => {
  it('normalizza i numeri e prefissa +39 quando manca', () => {
    expect(normalizzaTelefono('333 123 4567')).toBe('+393331234567');
    expect(normalizzaTelefono('0039 333-123.4567')).toBe('+393331234567');
    expect(normalizzaTelefono('+44 (7700) 900123')).toBe('+447700900123');
    expect(normalizzaTelefono('12345')).toBeNull();
    expect(normalizzaTelefono('+39 +39 333')).toBeNull();
  });
  // Revisione: un numero copiato da Contatti o da WhatsApp su iPhone arriva con segni invisibili.
  it('accetta i numeri incollati: segni di direzione invisibili, trattini tipografici, spazi e + a larghezza piena', () => {
    expect(normalizzaTelefono('\u202A+39 333 123 4567\u202C')).toBe('+393331234567');
    expect(normalizzaTelefono('333\u2011123\u20114567')).toBe('+393331234567');
    expect(normalizzaTelefono('+39\u00A0333\u00A0123\u00A04567')).toBe('+393331234567');
    expect(normalizzaTelefono('\uFF0B39 333 123 4567')).toBe('+393331234567');
  });
  it('nome, email facoltativa e condizione di invio', () => {
    expect(nomeValido(' A ')).toBe(false);
    expect(nomeValido('Al')).toBe(true);
    expect(emailValida('')).toBe(true);
    expect(emailValida('a@b')).toBe(false);
    const b = { ...bozzaVuota, data: '2026-10-02', ora: '15:00', nome: 'Mario', telefono: '3331234567' };
    expect(puoInviare(b)).toBe(true);
    expect(puoInviare({ ...b, ora: null })).toBe(false);
    expect(puoInviare({ ...b, telefono: '123' })).toBe(false);
    expect(richiestaDa(b, 'en')).toMatchObject({ telefono: '+393331234567', email: null, note: null, lingua: 'en' });
  });
  it('un secondo tocco entro 2 secondi non riparte (doppio clic)', () => {
    expect(consentiInvio(null, 1000)).toBe(true);
    expect(consentiInvio(1000, 2500)).toBe(false);
    expect(consentiInvio(1000, 3100)).toBe(true);
  });
});

describe('messaggio', () => {
  it('contiene data, ora, servizio, nome, numero e note nella lingua della richiesta', () => {
    const t = testoRichiesta(richiesta, false);
    expect(t).toContain('Data: 02/10/2026');
    expect(t).toContain('Ora: 15:00');
    expect(t).toContain('Servizio: Mix & Master');
    expect(t).toContain('Numero: +393331234567');
    expect(t).not.toContain('Ricontattatemi');
    expect(testoRichiesta({ ...richiesta, lingua: 'en' }, true)).toContain('Please get back to me on WhatsApp');
  });
  it('il link WhatsApp porta il testo intero, con & # a capo accenti ed emoji codificati', () => {
    const t = testoRichiesta(richiesta, false);
    const url = urlWhatsApp('393331234567', t);
    expect(url.startsWith('https://wa.me/393331234567?text=')).toBe(true);
    const codificato = url.split('?text=')[1] ?? '';
    expect(codificato).not.toMatch(/[&#\s]/);
    expect(decodeURIComponent(codificato)).toBe(t);
  });
  it('mailto con oggetto e corpo codificati', () => {
    const url = urlEmail('studio@example.org', 'Oggetto & co', 'riga 1\nriga 2');
    expect(url).toBe('mailto:studio@example.org?subject=Oggetto%20%26%20co&body=riga%201%0Ariga%202');
  });
});

describe('servizio', () => {
  it('modalità: valori noti, altrimenti mock in sviluppo e whatsapp in build', () => {
    expect(modalitaPrenotazioni('spaziora', false)).toBe('spaziora');
    expect(modalitaPrenotazioni(undefined, true)).toBe('mock');
    expect(modalitaPrenotazioni('boh', false)).toBe('whatsapp');
  });
  it('whatsapp: link wa.me col numero, email se il numero manca', () => {
    const opz = { whatsapp: '393331234567', email: 'studio@example.org', slot: SLOT, spaziora: { url: '', studio: 'nolocation' } };
    const conNumero = creaServizio('whatsapp', opz).collegamento?.(richiesta);
    expect(conNumero?.tipo).toBe('whatsapp');
    expect(conNumero?.url).toMatch(/^https:\/\/wa\.me\/393331234567\?text=/);
    const senza = creaServizio('whatsapp', { ...opz, whatsapp: '' }).collegamento?.(richiesta);
    expect(senza?.tipo).toBe('email');
    expect(senza?.url).toMatch(/^mailto:studio@example\.org\?subject=/);
  });
  it('spaziora senza URL ripiega su whatsapp', () => {
    const s = creaServizio('spaziora', { whatsapp: '39333', email: 'a@b.it', slot: SLOT, spaziora: { url: '', studio: 'x' } });
    expect(s.modalita).toBe('whatsapp');
  });
});

describe('adattatore spaziora', () => {
  const risposta = (status: number, corpo: unknown) =>
    Promise.resolve(new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } }));

  type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

  it('orari reali, e orari fissi se la chiamata fallisce o risponde male', async () => {
    const ok = vi.fn<Fetch>(() => risposta(200, { slot: ['14:00'] }));
    expect(await creaServizioSpaziora('https://api.test', 'nolocation', SLOT, ok as unknown as typeof fetch).disponibilita('2026-10-02')).toEqual(['14:00']);
    expect(ok.mock.calls[0]?.[0]).toBe('https://api.test/api/pubblica_disponibilita.php?studio=nolocation&data=2026-10-02');
    const rotta = vi.fn(() => Promise.reject(new Error('rete')));
    expect(await creaServizioSpaziora('https://api.test', 'nolocation', SLOT, rotta).disponibilita('2026-10-02')).toEqual(SLOT);
    const strana = vi.fn(() => risposta(200, { slot: 'x' }));
    expect(await creaServizioSpaziora('https://api.test', 'nolocation', SLOT, strana).disponibilita('2026-10-02')).toEqual(SLOT);
  });

  it('mappa gli esiti dell’invio', async () => {
    const invia = (f: typeof fetch) => creaServizioSpaziora('https://api.test', 'nolocation', SLOT, f).invia!(richiesta);
    expect(await invia(vi.fn(() => risposta(201, { id: 'r1', stato: 'in_attesa' })))).toEqual({ tipo: 'inviata', id: 'r1' });
    expect(await invia(vi.fn(() => risposta(409, { errore: 'slot_non_disponibile' })))).toEqual({ tipo: 'errore', motivo: 'slot' });
    expect(await invia(vi.fn(() => risposta(429, { errore: 'troppe_richieste' })))).toEqual({ tipo: 'errore', motivo: 'troppe' });
    expect(await invia(vi.fn(() => risposta(400, { errore: 'campo_non_valido', campo: 'telefono' })))).toEqual({ tipo: 'errore', motivo: 'dati', campo: 'telefono' });
    expect(await invia(vi.fn(() => Promise.reject(new Error('giù'))))).toEqual({ tipo: 'errore', motivo: 'rete' });
  });

  it('invia il campo honeypot vuoto e lo slug dello studio', async () => {
    const f = vi.fn<Fetch>(() => risposta(201, { id: 'r2' }));
    await creaServizioSpaziora('https://api.test', 'nolocation', SLOT, f as unknown as typeof fetch).invia!(richiesta);
    const corpo = JSON.parse(String(f.mock.calls[0]?.[1]?.body));
    expect(corpo).toMatchObject({ studio: 'nolocation', sito: '', data: '2026-10-02', ora: '15:00', lingua: 'it' });
  });
});

// Revisione: il formato dei link wa.me (393331234567) passava la regola degli utenti come +39393331234567,
// cioè una chat che non esiste. Il numero dello studio deve dichiarare il prefisso.
describe('numero dello studio', () => {
  it('vuoto: nessun numero, il modulo ripiega sull’email', () => {
    expect(numeroStudio('')).toBe('');
    expect(numeroStudio('  ')).toBe('');
  });
  it('con + o 00 diventa solo cifre, come vuole wa.me', () => {
    expect(numeroStudio('+39 333 123 4567')).toBe('393331234567');
    expect(numeroStudio('0039 333 123 4567')).toBe('393331234567');
  });
  it('senza prefisso internazionale o non valido ferma la build', () => {
    expect(() => numeroStudio('393331234567')).toThrow(/prefisso/);
    expect(() => numeroStudio('333 123 4567')).toThrow(/prefisso/);
    expect(() => numeroStudio('+39 12')).toThrow(/non valido/);
  });
});

describe('adattatore spaziora, risposte anomale', () => {
  // Revisione: un 201 con un corpo non JSON diventava errore di rete, e chi riprova crea un doppione.
  it('un 201 senza JSON è comunque una richiesta inviata', async () => {
    const f = vi.fn(() => Promise.resolve(new Response('ok', { status: 201 })));
    expect(await creaServizioSpaziora('https://api.test', 'nolocation', SLOT, f).invia!(richiesta)).toEqual({ tipo: 'inviata', id: '' });
  });
});
