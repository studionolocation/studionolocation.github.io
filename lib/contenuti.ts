// Contenuti tipizzati: `satisfies` fa fallire il typecheck se un JSON perde un campo.
import attrezzaturaJson from '@/content/attrezzatura.json';
import ospitiJson from '@/content/ospiti.json';
import privacyJson from '@/content/privacy.json';
import sitoJson from '@/content/sito.json';
import testiJson from '@/content/testi.json';
import tracceJson from '@/content/tracce.json';
import type { Ospite, Privacy, Sito, Testi, Traccia, VoceAttrezzatura, VoceMenu } from '@/content/tipi';

// JSON allarga i letterali ('conv', 'mix_master', 'onde') a string: il controllo strutturale si fa sul
// tipo "largo" (manca un campo? errore di typecheck), i valori ammessi li verifica contenuti.test.ts.
type Largo<T> = T extends string ? string
  : T extends number ? number
  : T extends boolean ? boolean
  : T extends readonly (infer E)[] ? Largo<E>[]
  : T extends object ? { [K in keyof T]: Largo<T[K]> }
  : T;

export const testi = (testiJson satisfies Largo<Testi>) as Testi;
export const attrezzatura = (attrezzaturaJson satisfies Largo<VoceAttrezzatura[]>) as VoceAttrezzatura[];
export const ospiti: Ospite[] = ospitiJson satisfies Ospite[];
export const tracce = (tracceJson satisfies Largo<Traccia[]>) as Traccia[];
export const sito = (sitoJson satisfies Largo<Sito>) as Sito;
export const privacy: Privacy = privacyJson satisfies Privacy;

/** Voci del menu: quelle verso sezioni spente in sito.json spariscono con la sezione (spec §4.2). */
export function vociMenu(menu: VoceMenu[], s: Pick<Sito, 'suono' | 'ospiti'>): VoceMenu[] {
  const spente = new Set<string>();
  if (!s.suono.visibile) spente.add('#suono');
  if (!s.ospiti.visibile) spente.add('#artisti');
  return menu.filter((v) => !spente.has(v.href));
}
