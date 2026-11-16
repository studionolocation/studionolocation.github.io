// Forma d'onda dimostrativa del player (prototipo: initPlayer). I file audio non esistono ancora:
// le barre nascono da un seme, identiche al prototipo.
export const BARRE = 116;

export function generaBarre(seme: number, n = BARRE): number[] {
  const out: number[] = [];
  let s = seme;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < n; i++) {
    const x = i / n;
    const inviluppo = 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.1)), 0.5);
    const battuta = i % 8 === 0 ? 1.24 : i % 4 === 0 ? 1.1 : 1;
    out.push(Math.max(0.06, Math.min(1, inviluppo * battuta * (0.45 + rnd() * 0.65))));
  }
  return out;
}

/** Spec §2.11: sotto i 519 px il prototipo forzava barre da 1,5 px e un terzo usciva dal canvas.
    Qui barre e spazi scalano con la larghezza; sopra quella soglia la resa è identica. */
export function geometriaBarre(larghezza: number, n = BARRE): { passo: number; spazio: number; barra: number } {
  const spazio = 3;
  const barra = (larghezza - spazio * (n - 1)) / n;
  if (barra >= 1.5) return { passo: barra + spazio, spazio, barra };
  const passo = larghezza / n;
  return { passo, spazio: passo * 0.4, barra: passo * 0.6 };
}

export function formatoTempo(secondi: number): string {
  return `${Math.floor(secondi / 60)}:${String(Math.floor(secondi % 60)).padStart(2, '0')}`;
}
