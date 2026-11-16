// Modello dei contenuti (spec §2.3). Ogni testo dipendente dalla lingua è { it, en };
// nomi e marchi uguali nelle due lingue restano stringhe semplici.
export type Lingua = 'it' | 'en';
export interface Bilingue { it: string; en: string }
export type Testo = string | Bilingue;
export interface ElencoBilingue { it: string[]; en: string[] }

export type Categoria = 'conv' | 'pre' | 'mic' | 'mon';
export type ServizioId = 'registrazione' | 'mix_master' | 'produzione' | 'affitto_sala';

export interface VoceAttrezzatura {
  id: string;
  nome: Testo;
  categoria: Categoria;
  etichetta: Testo;
  descrizione: Bilingue;
  immagine: string; // percorso in media/ senza estensione, es. "gear/apollo"
}
export interface Ospite { nome: string; spotifyId: string }
export interface Traccia { titolo: Testo; categoria: Testo; durata: number; seme: number }
export interface Foto { foto: string; alt: Bilingue }
export interface PassoSequenza extends Foto { titolo: Bilingue; testo: Bilingue }
export interface VoceServizio { titolo: Testo; testo: Bilingue; nota: Bilingue }
export interface Sala extends Foto { titolo: Bilingue; testo: Bilingue; dettaglio: string }
export interface VoceFaq { domanda: Bilingue; risposta: Bilingue }
export interface VoceMenu { href: string; testo: Testo }
export interface ScelteServizio { valore: ServizioId; testo: Testo }

export interface Testi {
  meta: { titolo: Bilingue; descrizione: Bilingue };
  salta: Bilingue;
  testata: { marchio: string; menu: VoceMenu[]; etichettaMenu: Bilingue; prenota: Bilingue; etichettaLingua: Bilingue };
  hero: { riga1: string; riga2: string; foto: string; alt: Bilingue; testo: Bilingue; prenota: Bilingue; ascolta: Bilingue; riga: Bilingue };
  nastro: { etichetta: Bilingue };
  sequenza: { passi: PassoSequenza[]; etichettaElenco: Bilingue };
  comeLavoriamo: { frase: Bilingue; titolo: Bilingue; paragrafi: Bilingue[] };
  servizi: { titolo: Bilingue; voci: VoceServizio[] };
  sale: { regia: Sala; cabina: Sala };
  attrezzatura: { titolo: Bilingue; testo: Bilingue; testoTocco: Bilingue; etichettaFiltri: Bilingue; filtri: Record<'tutto' | Categoria, Testo>; postazione: Bilingue };
  suono: { titolo: Bilingue; nota: Bilingue; suggerimento: Bilingue; suggerimentoTocco: Bilingue; play: Bilingue; pausa: Bilingue; etichettaOnda: Bilingue; etichettaElenco: Bilingue };
  ospiti: { titolo: Bilingue; testo: Bilingue; carica: Bilingue; avviso: Bilingue; apri: Bilingue };
  faq: { titolo: Bilingue; voci: VoceFaq[] };
  prenotazione: {
    titolo: Bilingue; sottotitolo: Bilingue; mesePrecedente: Bilingue; meseSuccessivo: Bilingue;
    settimana: ElencoBilingue; mesi: ElencoBilingue; giornoPassato: Bilingue; giornoEsaurito: Bilingue; orario: Bilingue;
    nessunOrario: Bilingue;
    riepilogo: Bilingue; nessunaData: Bilingue;
    campi: { nome: Bilingue; email: Bilingue; telefono: Bilingue; note: Bilingue };
    etichettaServizi: Bilingue; servizi: ScelteServizio[];
    privacy: { testo: Bilingue; link: Bilingue };
    invia: { whatsapp: Bilingue; altro: Bilingue }; inInvio: Bilingue; nota: Bilingue; senzaJs: Bilingue;
    errori: { nome: Bilingue; telefono: Bilingue; email: Bilingue; slotOccupato: Bilingue; troppe: Bilingue; rete: Bilingue; dati: Bilingue };
    esito: Record<'whatsapp' | 'email' | 'inviata' | 'simulata', { titolo: Bilingue; testo: Bilingue }>;
    azioni: { whatsapp: Bilingue; instagram: Bilingue; email: Bilingue; copia: Bilingue; copiato: Bilingue; nuova: Bilingue };
    messaggio: {
      saluto: Bilingue; oggetto: Bilingue; richiamo: Bilingue; chiusura: Bilingue;
      etichette: { data: Bilingue; ora: Bilingue; servizio: Bilingue; nome: Bilingue; telefono: Bilingue; email: Bilingue; note: Bilingue };
    };
  };
  contatti: {
    titolo: Bilingue; testo: Bilingue; instagram: string;
    mappa: { mostra: Bilingue; apri: Bilingue; avviso: Bilingue; titoloIframe: Bilingue; indirizzo: Bilingue };
  };
  piede: { copyright: string; privacy: string; appuntamento: Bilingue };
  nonTrovata: { titolo: Bilingue; testo: Bilingue; torna: Bilingue };
}

export interface Sito {
  nome: string;
  indirizzo: { via: string; citta: string; paese: string };
  email: string;
  instagram: { utente: string; url: string };
  whatsapp: string;
  url: string;
  mappa: { ricerca: string; embed: string };
  marchi: string[];
  slotFissi: string[];
  sfondo: 'onde' | 'spento';
  grana: boolean;
  ospiti: { visibile: boolean };
  suono: { visibile: boolean };
}

export interface SezionePrivacy { titolo: Bilingue; paragrafi: Bilingue[] }
export interface ConsensiPrivacy {
  titolo: Bilingue; testo: Bilingue; spotify: Bilingue; google: Bilingue; attivo: Bilingue; spento: Bilingue; disattiva: Bilingue;
}
export interface Privacy {
  titolo: Bilingue; avviso: Bilingue; aggiornamento: Bilingue; sezioni: SezionePrivacy[]; consensi: ConsensiPrivacy; torna: Bilingue;
}
