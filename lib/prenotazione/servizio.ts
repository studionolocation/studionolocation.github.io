import { creaServizioMock } from './mock';
import { creaServizioSpaziora } from './spaziora';
import type { Modalita, ServizioPrenotazioni } from './tipi';
import { creaServizioWhatsApp } from './whatsapp';

export interface OpzioniServizio {
  whatsapp: string; // solo cifre, formato internazionale
  email: string;
  slot: string[];
  spaziora: { url: string; studio: string };
}

export function creaServizio(modalita: Modalita, o: OpzioniServizio): ServizioPrenotazioni {
  if (modalita === 'mock') return creaServizioMock(o.slot);
  if (modalita === 'spaziora' && o.spaziora.url) return creaServizioSpaziora(o.spaziora.url, o.spaziora.studio, o.slot);
  return creaServizioWhatsApp(o.whatsapp, o.email, o.slot);
}
