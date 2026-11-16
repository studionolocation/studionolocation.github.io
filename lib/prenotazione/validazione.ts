import type { Lingua, ServizioId } from '@/content/tipi';
import type { Richiesta } from './tipi';

// Regole del modulo (spec §2.6). Il numero si normalizza in E.164 con l'Italia come default.
// NFKC porta cifre e "+" a larghezza piena ai caratteri normali; \p{Cf} toglie i segni di direzione
// invisibili che iPhone aggiunge ai numeri copiati da Contatti o da WhatsApp; \p{Pd} ogni tipo di trattino.
const pulisci = (grezzo: string) => grezzo.normalize('NFKC').replace(/[\s\p{Cf}\p{Pd}.()/]/gu, '');

export function normalizzaTelefono(grezzo: string): string | null {
  let n = pulisci(grezzo);
  if (n.startsWith('00')) n = `+${n.slice(2)}`;
  if (!n.startsWith('+')) n = `+39${n}`;
  return /^\+\d{8,15}$/.test(n) ? n : null;
}

/**
 * Numero WhatsApp dello studio, dalla configurazione: solo cifre, come vuole wa.me, e il prefisso deve
 * esserci. Il formato dei link wa.me (393331234567), con la regola degli utenti, diventerebbe
 * +39393331234567: una chat che non esiste, con la build verde. Meglio fermarla con un messaggio chiaro.
 */
export function numeroStudio(valore: string): string {
  const pulito = pulisci(valore);
  if (!pulito) return '';
  if (!pulito.startsWith('+') && !pulito.startsWith('00')) {
    throw new Error(`Numero WhatsApp dello studio senza prefisso internazionale: "${valore}". Scrivilo come +39 333 123 4567.`);
  }
  const n = normalizzaTelefono(pulito);
  if (!n) throw new Error(`Numero WhatsApp dello studio non valido: "${valore}".`);
  return n.slice(1);
}

export const nomeValido = (nome: string) => nome.trim().length >= 2 && nome.trim().length <= 100;

export const emailValida = (email: string) =>
  email.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

export interface Bozza {
  data: string | null;
  ora: string | null;
  nome: string;
  telefono: string;
  email: string;
  servizio: ServizioId | null;
  note: string;
}

export const bozzaVuota: Bozza = { data: null, ora: null, nome: '', telefono: '', email: '', servizio: null, note: '' };

export function puoInviare(b: Bozza): boolean {
  return !!b.data && !!b.ora && nomeValido(b.nome) && normalizzaTelefono(b.telefono) !== null && emailValida(b.email);
}

export function richiestaDa(b: Bozza, lingua: Lingua): Richiesta | null {
  const telefono = normalizzaTelefono(b.telefono);
  if (!b.data || !b.ora || !telefono || !nomeValido(b.nome) || !emailValida(b.email)) return null;
  return {
    data: b.data, ora: b.ora, nome: b.nome.trim(), telefono,
    email: b.email.trim() || null, servizio: b.servizio, note: b.note.trim() || null, lingua,
  };
}

/** Doppio tocco sul link di invio: il secondo entro la finestra non apre un'altra scheda. */
export function consentiInvio(ultimo: number | null, ora: number, finestra = 2000): boolean {
  return ultimo === null || ora - ultimo >= finestra;
}
