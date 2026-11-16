import { formatoData } from '@/lib/calendario';
import { testi } from '@/lib/contenuti';
import { testo } from '@/lib/testo';
import type { Richiesta } from './tipi';

// Testo della richiesta, uguale nella sostanza al corpo mailto del prototipo, nella lingua del sito.
export function testoRichiesta(r: Richiesta, perEmail: boolean): string {
  const m = testi.prenotazione.messaggio;
  const e = m.etichette;
  const l = r.lingua;
  const scelta = testi.prenotazione.servizi.find((s) => s.valore === r.servizio);
  const righe = [
    testo(m.saluto, l),
    '',
    `${testo(e.data, l)}: ${formatoData(r.data)}`,
    `${testo(e.ora, l)}: ${r.ora}`,
    ...(scelta ? [`${testo(e.servizio, l)}: ${testo(scelta.testo, l)}`] : []),
    '',
    `${testo(e.nome, l)}: ${r.nome}`,
    `${testo(e.telefono, l)}: ${r.telefono}`,
    ...(r.email ? [`${testo(e.email, l)}: ${r.email}`] : []),
    ...(r.note ? ['', `${testo(e.note, l)}: ${r.note}`] : []),
    ...(perEmail ? ['', testo(m.richiamo, l)] : []),
    '',
    testo(m.chiusura, l),
  ];
  return righe.join('\n');
}

export const urlWhatsApp = (numero: string, corpo: string) => `https://wa.me/${numero}?text=${encodeURIComponent(corpo)}`;

export const urlEmail = (indirizzo: string, oggetto: string, corpo: string) =>
  `mailto:${indirizzo}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(corpo)}`;

export const oggettoEmail = (r: Richiesta) =>
  `${testo(testi.prenotazione.messaggio.oggetto, r.lingua)} — ${formatoData(r.data)} ${r.ora}`;
