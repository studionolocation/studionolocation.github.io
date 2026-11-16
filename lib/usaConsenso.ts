'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { archivioBrowser, creaStoreConsenso, type Fornitore } from '@/lib/consenso';

const store = creaStoreConsenso(archivioBrowser);

// Lato server (export statico) non c'è consenso: l'HTML contiene sempre le anteprime.
export function useConsenso(fornitore: Fornitore): [boolean, () => void, () => void] {
  const consentito = useSyncExternalStore(store.iscrivi, () => store.ha(fornitore), () => false);
  const consenti = useCallback(() => store.consenti(fornitore), [fornitore]);
  const revoca = useCallback(() => store.revoca(fornitore), [fornitore]);
  return [consentito, consenti, revoca];
}
