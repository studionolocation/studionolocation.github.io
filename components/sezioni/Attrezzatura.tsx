'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Categoria, VoceAttrezzatura } from '@/content/tipi';
import { attrezzatura, testi } from '@/lib/contenuti';
import { srcSet } from '@/lib/immagini';
import { useLingua } from '@/lib/lingua';
import { useMovimento } from '@/lib/motore';
import { Immagine } from '@/components/ui/Immagine';
import { Rivela } from '@/components/ui/Rivela';

type Filtro = 'tutto' | Categoria;
const FILTRI: Filtro[] = ['tutto', 'conv', 'pre', 'mic', 'mon'];
const DIMENSIONI_FOTO = '(max-width: 620px) 100vw, 40vw';

// Pannello chiaro #E0E2DF con la foto prodotto: il fondo degli scatti coincide col grigio del marchio.
function FotoProdotto({ voce }: { voce: VoceAttrezzatura }) {
  const movimento = useMovimento();
  const rif = useRef<HTMLImageElement>(null);

  // La foto entra mettendosi a fuoco (prototipo initGear): niente sovrapposizioni, regge anche passando veloci.
  useEffect(() => {
    const img = rif.current;
    if (!img || !movimento) return;
    img.style.transition = 'none';
    img.style.transform = 'scale(1.06)';
    img.style.opacity = '0.55';
    void img.offsetWidth;
    img.style.transition = 'transform .45s cubic-bezier(.16,1,.3,1), opacity .28s ease';
    img.style.transform = 'scale(1)';
    img.style.opacity = '1';
  }, [voce.id, movimento]);

  return (
    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-testo p-[26px]">
      <Immagine ref={rif} chiave={voce.immagine} alt="" sizes={DIMENSIONI_FOTO} className="max-h-full max-w-full object-contain" />
    </div>
  );
}

// "Cosa c'è nel rack" (righe 222–322 e initGear). Sotto i 620 px il pannello laterale diventa un
// pannello in linea sotto la voce toccata (spec §2.11): nel prototipo stava sopra la lista, fuori vista.
export function Attrezzatura() {
  const { t } = useLingua();
  const a = testi.attrezzatura;
  const [filtro, setFiltro] = useState<Filtro>('tutto');
  const [attivo, setAttivo] = useState(attrezzatura[0]?.id ?? '');
  const sezione = useRef<HTMLElement>(null);

  const visibili = useMemo(() => attrezzatura.filter((v) => filtro === 'tutto' || v.categoria === filtro), [filtro]);
  const voceAttiva = attrezzatura.find((v) => v.id === attivo) ?? attrezzatura[0]!;

  // Le foto prodotto si precaricano quando la sezione è a 800 px, non all'apertura della pagina.
  useEffect(() => {
    const el = sezione.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const osservatore = new IntersectionObserver(
      ([voce]) => {
        if (!voce?.isIntersecting) return;
        osservatore.disconnect();
        for (const v of attrezzatura) {
          const im = new Image();
          im.sizes = DIMENSIONI_FOTO;
          im.srcset = srcSet(v.immagine, 'webp');
        }
      },
      { rootMargin: '800px 0px' },
    );
    osservatore.observe(el);
    return () => osservatore.disconnect();
  }, []);

  // Sul telefono aprire una voce chiude il pannello in linea di quella prima: se stava sopra, la voce
  // toccata salirebbe di tutta la sua altezza. Chromium lo compensa da sé (scroll anchoring), WebKit no,
  // quindi su iPhone la voce scappava dallo schermo: la posizione si ricorda e si ripristina a mano.
  const ancora = useRef<{ id: string; top: number } | null>(null);
  const scegli = (id: string, el: HTMLElement) => {
    if (id === attivo) return;
    ancora.current = { id, top: el.getBoundingClientRect().top };
    setAttivo(id);
  };
  useLayoutEffect(() => {
    const a = ancora.current;
    ancora.current = null;
    if (!a) return;
    const el = sezione.current?.querySelector<HTMLElement>(`[data-voce="${a.id}"]`);
    const scarto = el ? el.getBoundingClientRect().top - a.top : 0;
    if (Math.abs(scarto) > 1) window.scrollBy({ top: scarto, behavior: 'instant' });
  }, [attivo]);

  const scegliFiltro = (f: Filtro) => {
    setFiltro(f);
    const prima = attrezzatura.find((v) => f === 'tutto' || v.categoria === f);
    if (prima) setAttivo(prima.id);
  };

  return (
    <section
      ref={sezione}
      id="hardware"
      data-sezione="attrezzatura"
      className="relative border-t border-t-filetto px-margine py-[clamp(80px,10vh,130px)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-[clamp(36px,4vw,60px)] grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-[clamp(24px,4vw,72px)] tablet:grid-cols-[minmax(0,1fr)]">
          <Rivela tipo="su" as="h2" className="m-0 text-[length:clamp(30px,3.6vw,52px)] leading-[1.02] font-semibold tracking-[-.04em]">
            {t(a.titolo)}
          </Rivela>
          <div>
            <Rivela tipo="dissolvenza" as="p" className="mt-0 mb-[22px] max-w-[520px] text-[16px] leading-[1.62] text-corpo [text-wrap:pretty]">
              <span className="tocco:hidden">{t(a.testo)}</span>
              <span className="hidden tocco:inline">{t(a.testoTocco)}</span>
            </Rivela>
            <div role="group" aria-label={t(a.etichettaFiltri)} className="flex flex-wrap gap-[20px]">
              {FILTRI.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filtro === f}
                  onClick={() => scegliFiltro(f)}
                  className={`cursor-pointer border-0 border-b bg-transparent px-0 pt-0 pb-[3px] text-[13.333px] [transition:color_.2s_ease,border-color_.2s_ease] ${
                    filtro === f ? 'border-b-accento text-testo' : 'border-b-transparent text-etichetta hover:text-testo'
                  }`}
                >
                  {t(a.filtri[f])}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,.85fr)] items-start gap-[clamp(24px,4vw,64px)] telefono:grid-cols-[minmax(0,1fr)]">
          <div className="border-t border-t-filetto">
            {visibili.map((v) => {
              const acceso = v.id === attivo;
              return (
                <div key={v.id}>
                  <button
                    type="button"
                    data-voce={v.id}
                    aria-pressed={acceso}
                    aria-describedby={`descrizione-${v.id}`}
                    onMouseEnter={(e) => scegli(v.id, e.currentTarget)}
                    onFocus={(e) => scegli(v.id, e.currentTarget)}
                    onClick={(e) => scegli(v.id, e.currentTarget)}
                    className={`flex w-full cursor-pointer items-baseline justify-between gap-[16px] border-0 border-b border-b-filetto-lista bg-transparent py-[14px] pr-0 text-left text-inherit [transition:padding-left_.25s_ease] ${acceso ? 'pl-[10px]' : 'pl-0'}`}
                  >
                    <span className={`text-[15.5px] ${acceso ? 'text-accento-testo' : ''}`}>{t(v.nome)}</span>
                    <span className="font-mono text-[11px] whitespace-nowrap text-etichetta">{t(v.etichetta)}</span>
                  </button>
                  {acceso && (
                    <div data-pannello-in-linea="" className="hidden pt-[14px] pb-[18px] telefono:block">
                      <FotoProdotto voce={v} />
                      <p className="mt-[14px] mb-0 text-[14.5px] leading-[1.6] text-corpo [text-wrap:pretty]">{t(v.descrizione)}</p>
                    </div>
                  )}
                  <span id={`descrizione-${v.id}`} hidden>{t(v.descrizione)}</span>
                </div>
              );
            })}
            <div className="pt-[18px] font-mono text-[11px] leading-[1.7] text-etichetta">{t(a.postazione)}</div>
          </div>

          <div data-pannello-attrezzatura="" className="sticky top-[92px] telefono:hidden">
            <FotoProdotto voce={voceAttiva} />
            <div className="pt-[18px]">
              <h3 className="mt-0 mb-[8px] text-[18px] font-semibold tracking-[-.02em]">{t(voceAttiva.nome)}</h3>
              <p className="m-0 text-[14.5px] leading-[1.6] text-corpo [text-wrap:pretty]">{t(voceAttiva.descrizione)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
