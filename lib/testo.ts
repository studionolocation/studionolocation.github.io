import type { ElencoBilingue, Lingua, Testo } from '@/content/tipi';

export function testo(t: Testo, lingua: Lingua): string {
  return typeof t === 'string' ? t : t[lingua];
}

export function elenco(e: ElencoBilingue, lingua: Lingua): string[] {
  return e[lingua];
}
