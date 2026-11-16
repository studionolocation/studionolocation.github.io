import type { Lingua, ServizioId } from '@/content/tipi';

export type Modalita = 'mock' | 'whatsapp' | 'spaziora';

export interface Richiesta {
  data: string; // YYYY-MM-DD, data locale
  ora: string; // HH:MM
  nome: string;
  telefono: string; // E.164
  email: string | null;
  servizio: ServizioId | null;
  note: string | null;
  lingua: Lingua;
}

export type EsitoInvio =
  | { tipo: 'inviata'; id: string }
  | { tipo: 'simulata' }
  | { tipo: 'errore'; motivo: 'slot' | 'troppe' | 'dati' | 'rete'; campo?: string };

export interface Collegamento { tipo: 'whatsapp' | 'email'; url: string; testo: string }

export interface ServizioPrenotazioni {
  modalita: Modalita;
  disponibilita(data: string): Promise<string[]>;
  /** Modalità a link: l'invio è un vero <a href>, calcolato prima del tocco (spec §2.11). */
  collegamento?(r: Richiesta): Collegamento;
  /** Modalità a richiesta: mock e spaziora. */
  invia?(r: Richiesta): Promise<EsitoInvio>;
}
