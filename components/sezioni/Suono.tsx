'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { testi, tracce } from '@/lib/contenuti';
import { BARRE, formatoTempo, generaBarre, geometriaBarre } from '@/lib/forma-onda';
import { useLingua } from '@/lib/lingua';
import { useSuFrame } from '@/lib/motore';
import { Rivela } from '@/components/ui/Rivela';

const ACCESO = '#7D2A40';
const SPENTO = '#4A4649';

// Player del prototipo (righe 324–369 e initPlayer). I file audio non esistono ancora: la forma d'onda
// è dimostrativa e lo dice il testo. Il tempo avanza con dt, quindi non dipende dal frame rate.
export function Suono() {
  const { t } = useLingua();
  const s = testi.suono;
  const [corrente, setCorrente] = useState(0);
  const [suona, setSuona] = useState(false);
  const tempo = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const testoTempo = useRef<HTMLSpanElement>(null);

  const traccia = tracce[corrente] ?? tracce[0]!;
  const barre = useMemo(() => generaBarre(traccia.seme), [traccia.seme]);

  const disegna = useCallback(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const g = geometriaBarre(w);
    const avanzamento = tempo.current / traccia.durata;
    barre.forEach((b, i) => {
      const bh = Math.max(2, b * h * 0.92);
      ctx.fillStyle = i / BARRE < avanzamento ? ACCESO : SPENTO;
      ctx.fillRect(i * g.passo, (h - bh) / 2, g.barra, bh);
    });
  }, [barre, traccia.durata]);

  // Tempo e slider si aggiornano sul DOM: a ogni frame, senza rifare il render di React.
  const aggiornaTempo = useCallback(() => {
    const secondi = Math.floor(tempo.current);
    if (testoTempo.current) testoTempo.current.textContent = formatoTempo(tempo.current);
    canvas.current?.setAttribute('aria-valuenow', String(secondi));
    canvas.current?.setAttribute('aria-valuetext', formatoTempo(tempo.current));
  }, []);

  const vaiA = useCallback((secondi: number) => {
    tempo.current = Math.max(0, Math.min(traccia.durata, secondi));
    aggiornaTempo();
    disegna();
  }, [traccia.durata, aggiornaTempo, disegna]);

  useEffect(() => {
    tempo.current = 0;
    aggiornaTempo();
    disegna();
    window.addEventListener('resize', disegna, { passive: true });
    return () => window.removeEventListener('resize', disegna);
  }, [disegna, aggiornaTempo]);

  useSuFrame((_ora, dt) => {
    tempo.current += dt / 1000;
    if (tempo.current >= traccia.durata) tempo.current = 0;
    aggiornaTempo();
    disegna();
  }, suona);

  const scegli = (i: number) => {
    setCorrente(i);
    setSuona(true);
  };

  const clic = (e: MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    vaiA(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * traccia.durata);
  };

  const tasti = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const salti: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 };
    if (e.key in salti) { e.preventDefault(); vaiA(tempo.current + (salti[e.key] ?? 0)); }
    else if (e.key === 'Home') { e.preventDefault(); vaiA(0); }
    else if (e.key === 'End') { e.preventDefault(); vaiA(traccia.durata); }
  };

  return (
    <section
      id="suono"
      data-sezione="suono"
      className="relative border-t border-t-filetto px-margine pt-[clamp(80px,10vh,130px)] pb-[clamp(96px,13vh,168px)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <Rivela tipo="su" as="h2" mb="10px" className="mt-0 text-[length:clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-.04em]">
          {t(s.titolo)}
        </Rivela>
        <Rivela tipo="dissolvenza" as="p" className="mt-0 mb-[clamp(36px,4vw,58px)] text-[14px] text-etichetta">
          {t(s.nota)}
        </Rivela>

        <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] items-start gap-[clamp(20px,3vw,44px)] tablet:grid-cols-[minmax(0,1fr)]">
          <div className="border-t border-t-filetto pt-[26px]">
            <div className="mb-[24px] flex items-end justify-between gap-[20px]">
              <div>
                <h3 data-titolo-traccia="" className="mt-0 mb-[6px] text-[length:clamp(22px,2.4vw,32px)] font-semibold tracking-[-.03em]">
                  {t(traccia.titolo)}
                </h3>
                <div className="text-[14px] text-etichetta">{t(traccia.categoria)}</div>
              </div>
              <div className="font-mono text-[12px] whitespace-nowrap text-etichetta">
                <span ref={testoTempo} data-tempo="">0:00</span> / <span data-durata="">{formatoTempo(traccia.durata)}</span>
              </div>
            </div>
            <canvas
              ref={canvas}
              role="slider"
              tabIndex={0}
              aria-label={t(s.etichettaOnda)}
              aria-valuemin={0}
              aria-valuemax={traccia.durata}
              aria-valuenow={0}
              aria-valuetext="0:00"
              onClick={clic}
              onKeyDown={tasti}
              className="block h-[126px] w-full cursor-pointer"
            />
            <div className="mt-[24px] flex items-center gap-[16px]">
              <button
                type="button"
                data-play=""
                aria-label={suona ? t(s.pausa) : t(s.play)}
                onClick={() => setSuona((v) => !v)}
                className="flex h-[48px] w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-accento p-0 text-[14px] text-testo [transition:scale_.25s_var(--ease-nolo)] hover:scale-[1.07] [html[data-movimento=off]_&]:hover:scale-100"
              >
                <span aria-hidden="true">{suona ? '❚❚' : '▶\uFE0E'}</span>
              </button>
              <div className="text-[13.5px] text-etichetta">
                <span className="tocco:hidden">{t(s.suggerimento)}</span>
                <span className="hidden tocco:inline">{t(s.suggerimentoTocco)}</span>
              </div>
            </div>
          </div>

          <div role="group" aria-label={t(s.etichettaElenco)} className="border-t border-t-filetto">
            {tracce.map((tr, i) => (
              <button
                key={i}
                type="button"
                data-traccia={i}
                aria-pressed={i === corrente}
                onClick={() => scegli(i)}
                className="flex w-full cursor-pointer items-baseline gap-[16px] border-0 border-b border-b-filetto-lista bg-transparent py-[17px] pr-0 pl-0 text-left text-inherit [transition:padding-left_.25s_ease] hover:pl-[10px]"
              >
                <span className={`font-mono text-[11px] ${i === corrente ? 'text-accento-testo' : 'text-etichetta'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px]">{t(tr.titolo)}</span>
                  <span className="mt-[3px] block text-[13px] text-etichetta">{t(tr.categoria)}</span>
                </span>
                <span className="font-mono text-[11px] text-etichetta">{formatoTempo(tr.durata)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
