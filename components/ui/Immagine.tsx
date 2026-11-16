import type { CSSProperties, Ref } from 'react';
import { immagine, srcPredefinita, srcSet } from '@/lib/immagini';

interface Props {
  chiave: string;
  alt: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  /** Solo per la foto dell'hero: caricata subito e con priorità alta. */
  priorita?: boolean;
  ref?: Ref<HTMLImageElement>;
}

// <picture> con display:contents: l'<img> si comporta come nel prototipo (percentuali sul contenitore).
export function Immagine({ chiave, alt, sizes, className, style, priorita = false, ref }: Props) {
  const v = immagine(chiave);
  return (
    <picture style={{ display: 'contents' }}>
      {v.formati.includes('avif') && <source type="image/avif" srcSet={srcSet(chiave, 'avif')} sizes={sizes} />}
      <source type="image/webp" srcSet={srcSet(chiave, 'webp')} sizes={sizes} />
      <img
        ref={ref}
        src={srcPredefinita(chiave)}
        alt={alt}
        width={v.larghezza}
        height={v.altezza}
        sizes={sizes}
        loading={priorita ? 'eager' : 'lazy'}
        decoding={priorita ? 'sync' : 'async'}
        fetchPriority={priorita ? 'high' : 'auto'}
        className={className}
        style={style}
      />
    </picture>
  );
}
