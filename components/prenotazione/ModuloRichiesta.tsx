'use client';

import { useState, type FormEvent, type MouseEvent, type RefObject } from 'react';
import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import type { Collegamento } from '@/lib/prenotazione/tipi';
import { emailValida, nomeValido, normalizzaTelefono, puoInviare, type Bozza } from '@/lib/prenotazione/validazione';

export type ChiaveErrore = 'slotOccupato' | 'troppe' | 'dati' | 'rete';

interface Props {
  bozza: Bozza;
  aggiorna: (parte: Partial<Bozza>) => void;
  riepilogo: string;
  /** true in modalità whatsapp: l'invio è un link calcolato prima del tocco (spec §2.11). */
  modalitaLink: boolean;
  collegamento: Collegamento | null;
  testoInvio: string;
  inInvio: boolean;
  errore: ChiaveErrore | null;
  onInvia: (e: FormEvent<HTMLFormElement>) => void;
  onClicLink: (e: MouseEvent<HTMLAnchorElement>) => void;
  rifLink: RefObject<HTMLAnchorElement | null>;
}

// Campi del prototipo (righe 485–502), a 16 px sul telefono perché iOS non ingrandisca la pagina.
// Il bordo al focus è #D0808F: il vinaccia su #4A4649 non si distingueva abbastanza.
const CAMPO =
  'w-full rounded-[2px] border border-solid border-bordo bg-transparent px-[15px] py-[14px] text-[15px] text-inherit outline-none [transition:border-color_.2s_ease] focus:border-accento-testo telefono:text-[16px]';
const INVIO =
  'box-border block w-full rounded-[3px] border-0 p-[16px] text-center text-[14px] font-semibold [transition:background_.25s_ease,color_.25s_ease]';

export function ModuloRichiesta(props: Props) {
  const { bozza, aggiorna, riepilogo, modalitaLink, collegamento, testoInvio, inInvio, errore, onInvia, onClicLink, rifLink } = props;
  const { t, lingua } = useLingua();
  const p = testi.prenotazione;
  const [toccati, setToccati] = useState({ nome: false, telefono: false, email: false });
  const tocca = (k: keyof typeof toccati) => setToccati((s) => ({ ...s, [k]: true }));

  // Gli errori compaiono solo dopo aver lasciato un campo con un valore sbagliato, mai sul vuoto.
  const erroreNome = toccati.nome && bozza.nome.trim() !== '' && !nomeValido(bozza.nome);
  const erroreTelefono = toccati.telefono && bozza.telefono.trim() !== '' && normalizzaTelefono(bozza.telefono) === null;
  const erroreEmail = toccati.email && !emailValida(bozza.email);
  const valida = puoInviare(bozza);
  const privacy = lingua === 'en' ? '/en/privacy/' : '/privacy/';
  const messaggio = (id: string, testo: string) => (
    <p id={id} className="-mt-[6px] mb-0 text-[12.5px] text-accento-testo">{testo}</p>
  );

  return (
    <form noValidate onSubmit={onInvia} className="flex flex-col gap-[14px]">
      <div className="flex items-baseline justify-between gap-[16px] border-b border-b-filetto pb-[14px]">
        <span className="text-[13.5px] text-etichetta">{t(p.riepilogo)}</span>
        <span data-riepilogo="" aria-live="polite" className="font-mono text-[12px] text-accento-testo">{riepilogo}</span>
      </div>

      <input
        type="text"
        name="nome"
        autoComplete="name"
        required
        aria-label={t(p.campi.nome)}
        placeholder={t(p.campi.nome)}
        value={bozza.nome}
        onChange={(e) => aggiorna({ nome: e.target.value })}
        onBlur={() => tocca('nome')}
        aria-invalid={erroreNome || undefined}
        aria-describedby={erroreNome ? 'errore-nome' : undefined}
        className={CAMPO}
      />
      {erroreNome && messaggio('errore-nome', t(p.errori.nome))}

      <input
        type="tel"
        name="telefono"
        inputMode="tel"
        autoComplete="tel"
        required
        aria-label={t(p.campi.telefono)}
        placeholder={t(p.campi.telefono)}
        value={bozza.telefono}
        onChange={(e) => aggiorna({ telefono: e.target.value })}
        onBlur={() => tocca('telefono')}
        aria-invalid={erroreTelefono || undefined}
        aria-describedby={erroreTelefono ? 'errore-telefono' : undefined}
        className={CAMPO}
      />
      {erroreTelefono && messaggio('errore-telefono', t(p.errori.telefono))}

      <input
        type="email"
        name="email"
        inputMode="email"
        autoComplete="email"
        aria-label={t(p.campi.email)}
        placeholder={t(p.campi.email)}
        value={bozza.email}
        onChange={(e) => aggiorna({ email: e.target.value })}
        onBlur={() => tocca('email')}
        aria-invalid={erroreEmail || undefined}
        aria-describedby={erroreEmail ? 'errore-email' : undefined}
        className={CAMPO}
      />
      {erroreEmail && messaggio('errore-email', t(p.errori.email))}

      <div role="group" aria-label={t(p.etichettaServizi)} className="flex flex-wrap gap-[6px]">
        {p.servizi.map((s) => {
          const scelto = bozza.servizio === s.valore;
          return (
            <button
              key={s.valore}
              type="button"
              aria-pressed={scelto}
              onClick={() => aggiorna({ servizio: scelto ? null : s.valore })}
              className={`cursor-pointer rounded-[2px] border border-solid bg-transparent px-[13px] py-[8px] text-[13px] [transition:all_.2s_ease] telefono:min-h-[44px] ${
                scelto ? 'border-accento text-accento-testo' : 'border-bordo text-etichetta hover:border-etichetta'
              }`}
            >
              {t(s.testo)}
            </button>
          );
        })}
      </div>

      <textarea
        name="note"
        rows={3}
        aria-label={t(p.campi.note)}
        placeholder={t(p.campi.note)}
        value={bozza.note}
        onChange={(e) => aggiorna({ note: e.target.value })}
        className={`${CAMPO} resize-y`}
      />

      <p className="m-0 text-[13px] leading-[1.5] text-etichetta">
        {t(p.privacy.testo)}{' '}
        <a href={privacy} className="text-accento-testo underline underline-offset-2">{t(p.privacy.link)}</a>
      </p>

      {errore && <p role="alert" className="m-0 text-[13px] leading-[1.5] text-accento-testo">{t(p.errori[errore])}</p>}

      {modalitaLink ? (
        collegamento ? (
          <a
            ref={rifLink}
            data-invio=""
            href={collegamento.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClicLink}
            className={`${INVIO} cursor-pointer bg-accento text-testo hover:bg-accento-hover hover:text-testo`}
          >
            {testoInvio}
          </a>
        ) : (
          <button data-invio="" type="button" disabled className={`${INVIO} cursor-not-allowed bg-filetto text-etichetta`}>
            {testoInvio}
          </button>
        )
      ) : (
        <button
          data-invio=""
          type="submit"
          disabled={!valida || inInvio}
          className={`${INVIO} ${valida && !inInvio ? 'cursor-pointer bg-accento text-testo hover:bg-accento-hover' : 'cursor-not-allowed bg-filetto text-etichetta'}`}
        >
          {inInvio ? t(p.inInvio) : testoInvio}
        </button>
      )}

      <div className="text-[12.5px] text-etichetta">{t(p.nota)}</div>
    </form>
  );
}
