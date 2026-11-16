'use client';

import { createContext, useContext } from 'react';
import type { ElencoBilingue, Lingua, Testo } from '@/content/tipi';
import { elenco, testo } from '@/lib/testo';

interface ContestoLingua { lingua: Lingua; cambia: (l: Lingua) => void }

const Contesto = createContext<ContestoLingua>({ lingua: 'it', cambia: () => {} });

export const LinguaProvider = Contesto.Provider;

export function useLingua() {
  const { lingua, cambia } = useContext(Contesto);
  return {
    lingua,
    cambia,
    t: (x: Testo) => testo(x, lingua),
    te: (x: ElencoBilingue) => elenco(x, lingua),
  };
}
