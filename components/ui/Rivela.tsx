'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useSuScroll } from '@/lib/motore';
import { inVista } from '@/lib/movimento';

type Tipo = 'su' | 'dissolvenza' | 'apertura';
type Tag = 'div' | 'h1' | 'h2' | 'h3' | 'p' | 'article';
type AttributiDati = { [k: `data-${string}`]: string | undefined };

interface Props extends AttributiDati {
  tipo: Tipo;
  as?: Tag;
  /** Margine inferiore voluto: con "su" si compensa il padding che evita di tagliare le discendenti. */
  mb?: string;
  className?: string;
  style?: CSSProperties;
  id?: string;
  children: ReactNode;
}

// Entrate del prototipo (data-reveal): titoli che salgono da una maschera, testi in dissolvenza,
// foto che si aprono dal basso. Gli stati iniziali sono in globals.css; qui si segna solo quando entrare.
export function Rivela({ tipo, as: Etichetta = 'div', mb, className, style, id, children, ...dati }: Props) {
  const rif = useRef<HTMLElement | null>(null);
  const [visto, setVisto] = useState(false);

  useSuScroll(() => {
    const el = rif.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (inVista(r.top, r.bottom, window.innerHeight)) setVisto(true);
  }, !visto);

  // Rete di sicurezza del prototipo: dopo 6 s tutto è visibile comunque.
  useEffect(() => {
    const id = setTimeout(() => setVisto(true), 6000);
    return () => clearTimeout(id);
  }, []);

  const stile: CSSProperties =
    tipo === 'su'
      ? { ...style, paddingBottom: '.09em', marginBottom: `calc(${mb ?? '0px'} - .09em)` }
      : { ...style, ...(mb ? { marginBottom: mb } : {}) };

  return (
    <Etichetta
      ref={(el: HTMLElement | null) => { rif.current = el; }}
      id={id}
      className={className}
      style={stile}
      {...dati}
      data-rivela={tipo}
      data-rivelato={visto ? '' : undefined}
    >
      {tipo === 'su' ? <span data-maschera="">{children}</span> : children}
    </Etichetta>
  );
}
