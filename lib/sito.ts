import { sito } from '@/lib/contenuti';
import type { Modalita } from '@/lib/prenotazione/tipi';
import { numeroStudio } from '@/lib/prenotazione/validazione';

export function modalitaPrenotazioni(valore: string | undefined, sviluppo: boolean): Modalita {
  if (valore === 'mock' || valore === 'whatsapp' || valore === 'spaziora') return valore;
  return sviluppo ? 'mock' : 'whatsapp';
}

const senzaBarra = (s: string) => s.replace(/\/+$/, '');
const numero = process.env.NEXT_PUBLIC_WHATSAPP || sito.whatsapp;

// Le variabili NEXT_PUBLIC_* si leggono per nome letterale: Next le sostituisce in build.
export const config = {
  modalita: modalitaPrenotazioni(process.env.NEXT_PUBLIC_PRENOTAZIONI, process.env.NODE_ENV === 'development'),
  // Senza prefisso o non valido: errore in build (numeroStudio), non una chat sbagliata in produzione.
  whatsapp: numeroStudio(numero),
  url: senzaBarra(process.env.NEXT_PUBLIC_SITO_URL || sito.url),
  spaziora: {
    url: senzaBarra(process.env.NEXT_PUBLIC_SPAZIORA_URL || ''),
    studio: process.env.NEXT_PUBLIC_SPAZIORA_STUDIO || 'nolocation',
  },
};
