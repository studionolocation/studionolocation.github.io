'use client';

import { useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type MouseEvent } from 'react';
import { dataIso, formatoData, meseDi, orariPrenotabili, spostaMese, type Mese } from '@/lib/calendario';
import { sito, testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { oggettoEmail } from '@/lib/prenotazione/messaggio';
import { creaServizio } from '@/lib/prenotazione/servizio';
import { bozzaVuota, consentiInvio, richiestaDa, type Bozza } from '@/lib/prenotazione/validazione';
import { config } from '@/lib/sito';
import { Calendario } from '@/components/prenotazione/Calendario';
import { EsitoInvio, type EsitoMostrato } from '@/components/prenotazione/EsitoInvio';
import { ModuloRichiesta, type ChiaveErrore } from '@/components/prenotazione/ModuloRichiesta';
import { Orari } from '@/components/prenotazione/Orari';
import { Rivela } from '@/components/ui/Rivela';

const nessunaIscrizione = () => () => {};

// Prenotazione (spec §2.6): giorno → ora → nome e numero WhatsApp → invio. Servizio, email e note facoltativi.
// Lo stato vive qui, quindi il cambio lingua sul posto non perde nulla (Review Focus 3).
export function Prenotazione() {
  const { t, lingua } = useLingua();
  const p = testi.prenotazione;
  const servizio = useMemo(
    () => creaServizio(config.modalita, { whatsapp: config.whatsapp, email: sito.email, slot: sito.slotFissi, spaziora: config.spaziora }),
    [],
  );

  // "Oggi" solo nel browser: nell'HTML statico varrebbe la data della build.
  const oggiIso = useSyncExternalStore(nessunaIscrizione, () => dataIso(new Date()), () => null);
  const oggi = useMemo(() => (oggiIso ? new Date(`${oggiIso}T00:00:00`) : null), [oggiIso]);
  const [mese, setMese] = useState<Mese | null>(null);
  const meseVisto = mese ?? (oggi ? meseDi(oggi) : null);

  const [bozza, setBozza] = useState<Bozza>(bozzaVuota);
  const [orari, setOrari] = useState<string[]>(sito.slotFissi);
  const [esito, setEsito] = useState<EsitoMostrato | null>(null);
  const [errore, setErrore] = useState<ChiaveErrore | null>(null);
  const [inInvio, setInInvio] = useState(false);
  const ultimoInvio = useRef<number | null>(null);
  const giornoRichiesto = useRef<string | null>(null);
  const rifLink = useRef<HTMLAnchorElement | null>(null);

  const aggiorna = (parte: Partial<Bozza>) => {
    setBozza((b) => ({ ...b, ...parte }));
    setErrore(null);
  };

  const caricaOrari = async (data: string) => {
    giornoRichiesto.current = data;
    // Per oggi restano solo gli orari non ancora iniziati, in ogni modalità.
    const liberi = orariPrenotabili(await servizio.disponibilita(data), data, new Date());
    if (giornoRichiesto.current === data) setOrari(liberi); // una risposta arrivata tardi non vale per un altro giorno
  };
  // Finiti gli orari fissi di oggi, anche il giorno si spegne: nessuno può più prenotarci.
  const oggiChiuso = oggiIso !== null && orariPrenotabili(sito.slotFissi, oggiIso, new Date()).length === 0;

  const scegliGiorno = (data: string) => {
    aggiorna({ data, ora: null });
    void caricaOrari(data);
  };

  const richiesta = richiestaDa(bozza, lingua);
  const collegamento = richiesta && servizio.collegamento ? servizio.collegamento(richiesta) : null;
  const testoInvio = servizio.collegamento && config.whatsapp ? t(p.invia.whatsapp) : t(p.invia.altro);

  const clicLink = (e: MouseEvent<HTMLAnchorElement>) => {
    const ora = Date.now();
    if (!collegamento || !richiesta || !consentiInvio(ultimoInvio.current, ora)) {
      e.preventDefault();
      return;
    }
    ultimoInvio.current = ora;
    const mostrato: EsitoMostrato = { ...collegamento, oggetto: oggettoEmail(richiesta) };
    // Il pannello arriva dopo che il browser ha seguito il link: il link non sparisce sotto il dito.
    window.setTimeout(() => setEsito(mostrato), 0);
  };

  const invia = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!richiesta) return;
    if (collegamento) { rifLink.current?.click(); return; } // Invio premuto dentro un campo
    if (!servizio.invia || inInvio) return;
    setInInvio(true);
    const r = await servizio.invia(richiesta);
    setInInvio(false);
    if (r.tipo === 'errore') {
      setErrore(r.motivo === 'slot' ? 'slotOccupato' : r.motivo);
      if (r.motivo === 'slot' && bozza.data) {
        setBozza((b) => ({ ...b, ora: null }));
        void caricaOrari(bozza.data);
      }
      return;
    }
    setEsito(r.tipo === 'inviata' ? { tipo: 'inviata' } : { tipo: 'simulata' });
  };

  const riepilogo = bozza.data ? `${formatoData(bozza.data)}${bozza.ora ? ` · ${bozza.ora}` : ''}` : t(p.nessunaData);

  return (
    <section
      id="prenota"
      data-sezione="prenota"
      className="relative border-t border-t-filetto px-margine pt-[clamp(80px,10vh,130px)] pb-[clamp(100px,13vh,170px)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <Rivela tipo="su" as="h2" mb="8px" className="mt-0 text-[length:clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-.04em]">
          {t(p.titolo)}
        </Rivela>
        <Rivela tipo="dissolvenza" as="p" className="mt-0 mb-[clamp(36px,4vw,58px)] max-w-[520px] text-[16px] leading-[1.6] text-corpo [text-wrap:pretty]">
          {t(p.sottotitolo)}
        </Rivela>
        <noscript>
          <p className="mt-0 mb-[24px] max-w-[520px] text-[15px] leading-[1.6] text-accento-testo">
            {t(p.senzaJs)}{' '}
            <a href={sito.instagram.url} className="underline">Instagram</a> ·{' '}
            <a href={`mailto:${sito.email}`} className="underline">{sito.email}</a>
          </p>
        </noscript>

        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start gap-[clamp(20px,3vw,44px)] tablet:grid-cols-[minmax(0,1fr)]">
          <div className="max-w-[400px] border border-solid border-filetto p-[clamp(20px,2.2vw,30px)]">
            <Calendario
              oggi={oggi}
              mese={meseVisto}
              scelta={bozza.data}
              chiusi={oggiChiuso && oggiIso ? [oggiIso] : []}
              onScegli={scegliGiorno}
              onMese={(delta) => { if (meseVisto) setMese(spostaMese(meseVisto, delta)); }}
            />
            <Orari orari={orari} scelta={bozza.ora} attivo={!!bozza.data} onScegli={(ora) => aggiorna({ ora })} />
          </div>

          {esito ? (
            <EsitoInvio esito={esito} onNuova={() => setEsito(null)} />
          ) : (
            <ModuloRichiesta
              bozza={bozza}
              aggiorna={aggiorna}
              riepilogo={riepilogo}
              modalitaLink={!!servizio.collegamento}
              collegamento={collegamento}
              testoInvio={testoInvio}
              inInvio={inInvio}
              errore={errore}
              onInvia={invia}
              onClicLink={clicLink}
              rifLink={rifLink}
            />
          )}
        </div>
      </div>
    </section>
  );
}
