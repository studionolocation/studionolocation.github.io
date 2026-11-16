'use client';

import { useEffect, useRef, useState } from 'react';
import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useMovimento, useSuFrame, useSuScroll } from '@/lib/motore';
import {
  avanzaTenda, insegui, passoSequenza, progressoSezione, scalaFotogramma, tendaIniziale, type StatoTenda,
} from '@/lib/movimento';
import { Immagine } from '@/components/ui/Immagine';

// Sequenza a scroll del prototipo (righe 110–139 e initSequence). Il valore letto dallo scroll insegue
// quello reale con ritardo; il cambio foto avviene sotto una tenda a tempo, mai due foto insieme.
export function Sequenza() {
  const { t } = useLingua();
  const passi = testi.sequenza.passi;
  const movimento = useMovimento();

  const sezione = useRef<HTMLElement>(null);
  const fotogrammi = useRef<(HTMLDivElement | null)[]>([]);
  const tenda = useRef<HTMLDivElement>(null);
  const barra = useRef<HTMLSpanElement>(null);
  const didascalia = useRef<HTMLDivElement>(null);
  const progresso = useRef(-1);
  const statoTenda = useRef<StatoTenda>(tendaIniziale(0));
  const forza = useRef(true);
  const ultimo = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const [numero, setNumero] = useState(0);
  const [testoMostrato, setTestoMostrato] = useState(0);

  useEffect(() => {
    const suResize = () => { forza.current = true; };
    window.addEventListener('resize', suResize, { passive: true });
    return () => { window.removeEventListener('resize', suResize); window.clearTimeout(timer.current); };
  }, []);

  const leggiBersaglio = () => {
    const sec = sezione.current;
    return sec ? progressoSezione(sec.getBoundingClientRect().top, sec.offsetHeight, window.innerHeight) : null;
  };

  const mostra = (indice: number, passo: number, t: number, conScala: boolean) => {
    fotogrammi.current.forEach((f, i) => {
      if (!f) return;
      const acceso = i === indice;
      f.style.opacity = acceso ? '1' : '0';
      f.style.visibility = acceso ? 'visible' : 'hidden';
      const img = f.querySelector('img');
      if (img && acceso && conScala) img.style.transform = `scale(${scalaFotogramma(i, passo, t).toFixed(4)})`;
    });
  };

  // Il numero cambia subito, titolo e testo dopo 160 ms di dissolvenza (come nel prototipo).
  const cambiaDidascalia = (indice: number, dissolvi: boolean) => {
    if (indice === ultimo.current) return;
    ultimo.current = indice;
    setNumero(indice);
    window.clearTimeout(timer.current);
    const el = didascalia.current;
    if (!dissolvi || !el) { setTestoMostrato(indice); return; }
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    timer.current = window.setTimeout(() => {
      if (ultimo.current !== indice) return; // nel frattempo lo scroll è andato oltre
      setTestoMostrato(indice);
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 160);
  };

  useSuFrame((ora, dt) => {
    const bersaglio = leggiBersaglio();
    if (bersaglio === null) return;
    const nuovo = progresso.current < 0 || forza.current;
    progresso.current = nuovo ? bersaglio : insegui(progresso.current, bersaglio, 0.085, 0.0004, dt);
    if (barra.current) barra.current.style.width = `${(progresso.current * 100).toFixed(2)}%`;
    const { passo, t } = passoSequenza(progresso.current, passi.length);
    if (nuovo) { statoTenda.current = tendaIniziale(passo); forza.current = false; }
    const r = avanzaTenda(statoTenda.current, passo, ora);
    statoTenda.current = r.stato;
    if (tenda.current) tenda.current.style.transform = `translate3d(${r.x.toFixed(2)}%,0,0)`;
    mostra(r.stato.mostrato, passo, t, true);
    cambiaDidascalia(r.stato.mostrato, true);
  }, movimento);

  // Movimento ridotto: nessuna tenda né scala, cambio foto con una dissolvenza breve.
  useSuScroll(() => {
    const bersaglio = leggiBersaglio();
    if (bersaglio === null) return;
    if (barra.current) barra.current.style.width = `${(bersaglio * 100).toFixed(2)}%`;
    const { passo } = passoSequenza(bersaglio, passi.length);
    mostra(passo, passo, 0, false);
    cambiaDidascalia(passo, false);
  }, !movimento);

  const passo = passi[testoMostrato] ?? passi[0]!;

  return (
    <section ref={sezione} id="studio" data-sezione="sequenza" className="relative h-[400vh] bg-fondo">
      <h2 className="sr-only">{t(testi.sequenza.etichettaElenco)}</h2>
      <ol className="sr-only">
        {passi.map((p) => (
          <li key={p.foto}>{t(p.titolo)}. {t(p.testo)}</li>
        ))}
      </ol>

      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {passi.map((p, i) => (
          <div
            key={p.foto}
            ref={(el) => { fotogrammi.current[i] = el; }}
            data-fotogramma=""
            className="absolute inset-0 [html[data-movimento=off]_&]:[transition:opacity_.25s_ease]"
            style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? 'visible' : 'hidden' }}
          >
            <Immagine chiave={p.foto} alt={t(p.alt)} sizes="100vw" className="h-full w-full object-cover opacity-55 will-change-transform" />
          </div>
        ))}
        <div
          ref={tenda}
          data-tenda=""
          className="pointer-events-none absolute top-0 bottom-0 left-0 w-full will-change-transform"
          style={{ transform: 'translate3d(-101%,0,0)', background: 'linear-gradient(90deg, #262425 0 calc(100% - 2px), #7d2a40 calc(100% - 2px))' }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(100deg, rgba(38,36,37,.93) 0%, rgba(38,36,37,.6) 45%, rgba(38,36,37,.25) 100%)' }}
        />

        <div className="relative flex h-full items-center px-margine" data-didascalia="" aria-hidden="true">
          <div className="max-w-[620px]">
            <div data-didascalia-numero="" className="mb-[22px] font-mono text-[11px] text-accento-testo">
              {String(numero + 1).padStart(2, '0')}
            </div>
            <div ref={didascalia} className="[transition:opacity_.22s_ease,transform_.22s_ease]">
              <p data-didascalia-titolo="" className="m-0 mb-[18px] text-[length:clamp(34px,5vw,74px)] leading-none font-semibold tracking-[-.04em]">
                {t(passo.titolo)}
              </p>
              <p className="m-0 max-w-[520px] text-[length:clamp(16px,1.25vw,19px)] leading-[1.6] text-corpo [text-wrap:pretty]">
                {t(passo.testo)}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute right-margine bottom-[26px] left-margine h-px bg-filetto">
          <span ref={barra} data-barra="" className="absolute top-0 left-0 h-full w-0 bg-accento" />
        </div>
      </div>
    </section>
  );
}
