import { oggettoEmail, testoRichiesta, urlEmail, urlWhatsApp } from './messaggio';
import type { ServizioPrenotazioni } from './tipi';

// Al lancio (spec D4): la richiesta parte da WhatsApp di chi prenota; senza numero dello studio, via email.
export function creaServizioWhatsApp(numero: string, email: string, slot: string[]): ServizioPrenotazioni {
  return {
    modalita: 'whatsapp',
    disponibilita: async () => slot,
    collegamento(r) {
      if (numero) {
        const corpo = testoRichiesta(r, false);
        return { tipo: 'whatsapp', url: urlWhatsApp(numero, corpo), testo: corpo };
      }
      const corpo = testoRichiesta(r, true);
      return { tipo: 'email', url: urlEmail(email, oggettoEmail(r), corpo), testo: corpo };
    },
  };
}
