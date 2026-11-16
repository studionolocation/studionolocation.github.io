import type { EsitoInvio, ServizioPrenotazioni } from './tipi';

// Adattatore per l'API pubblica di Spaziora (spec, Allegato A). Timeout di 10 s; se la disponibilità
// non risponde si mostrano gli orari fissi, così la richiesta si può comunque mandare.
export function creaServizioSpaziora(
  base: string, studio: string, slotRiserva: string[], f: typeof fetch = fetch, timeout = 10_000,
): ServizioPrenotazioni {
  const chiama = async (url: string, init?: RequestInit) => {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), timeout);
    try { return await f(url, { ...init, signal: ctrl.signal }); } finally { clearTimeout(id); }
  };

  return {
    modalita: 'spaziora',
    async disponibilita(data) {
      try {
        const r = await chiama(`${base}/api/pubblica_disponibilita.php?studio=${encodeURIComponent(studio)}&data=${data}`);
        if (!r.ok) return slotRiserva;
        const j = (await r.json()) as { slot?: unknown };
        return Array.isArray(j.slot) && j.slot.every((s) => typeof s === 'string') ? (j.slot as string[]) : slotRiserva;
      } catch {
        return slotRiserva;
      }
    },
    async invia(richiesta): Promise<EsitoInvio> {
      try {
        const r = await chiama(`${base}/api/pubblica_richiesta.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studio, ...richiesta, sito: '' }),
        });
        if (r.status === 201) {
          // Già accettata dal server: un corpo illeggibile non la trasforma in errore, o chi riprova crea un doppione.
          const j = (await r.json().catch(() => ({}))) as { id?: unknown };
          return { tipo: 'inviata', id: String(j.id ?? '') };
        }
        if (r.status === 409) return { tipo: 'errore', motivo: 'slot' };
        if (r.status === 429) return { tipo: 'errore', motivo: 'troppe' };
        if (r.status === 400) {
          const j = (await r.json().catch(() => ({}))) as { campo?: string };
          return j.campo ? { tipo: 'errore', motivo: 'dati', campo: j.campo } : { tipo: 'errore', motivo: 'dati' };
        }
        return { tipo: 'errore', motivo: 'rete' };
      } catch {
        return { tipo: 'errore', motivo: 'rete' };
      }
    },
  };
}
