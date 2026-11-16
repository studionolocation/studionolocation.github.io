'use client';

import type { Ospite } from '@/content/tipi';
import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';
import { useConsenso } from '@/lib/usaConsenso';

// Al posto dell'iframe (spec §2.10): stessa altezza di 152 px, nessuna richiesta a Spotify finché
// non si clicca. Il primo clic vale per tutti e sette i player.
export function AnteprimaSpotify({ ospite }: { ospite: Ospite }) {
  const { t } = useLingua();
  const o = testi.ospiti;
  const [consentito, consenti] = useConsenso('spotify');

  if (consentito) {
    return (
      <iframe
        src={`https://open.spotify.com/embed/artist/${ospite.spotifyId}?utm_source=generator&theme=0`}
        width="100%"
        height="152"
        loading="lazy"
        allow="clipboard-write; encrypted-media; picture-in-picture"
        title={ospite.nome}
        className="block border-0"
      />
    );
  }

  return (
    // border-box: in content-box i 16 px di padding la portavano a 184 px e al consenso la pagina saltava.
    <div data-anteprima-spotify="" className="box-border flex h-[152px] flex-col justify-between bg-fondo-alt p-[16px]">
      <button
        type="button"
        onClick={consenti}
        className="self-start cursor-pointer rounded-[2px] border border-solid border-bordo bg-transparent px-[13px] py-[8px] text-[13px] text-testo [transition:border-color_.2s_ease] hover:border-accento telefono:py-[13px]"
      >
        {t(o.carica)}
      </button>
      <div className="flex items-baseline justify-between gap-[10px]">
        {/* Corpo e non etichetta: sul fondo alternativo l'etichetta fa 4,4:1, sotto il minimo di 4,5. */}
        <span className="font-mono text-[10.5px] text-corpo">{t(o.avviso)}</span>
        <a
          href={`https://open.spotify.com/artist/${ospite.spotifyId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[12.5px] whitespace-nowrap text-accento-testo"
        >
          {t(o.apri)}
        </a>
      </div>
    </div>
  );
}
