import type { ServizioPrenotazioni } from './tipi';

// Sviluppo e anteprime: nessun messaggio parte davvero.
export function creaServizioMock(slot: string[], attesa = 600): ServizioPrenotazioni {
  return {
    modalita: 'mock',
    disponibilita: async () => slot,
    invia: () => new Promise((risolvi) => setTimeout(() => risolvi({ tipo: 'simulata' }), attesa)),
  };
}
