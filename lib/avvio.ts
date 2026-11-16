// Script di avvio (spec §2.5): gira nel <head> prima del primo disegno.
// data-js abilita gli stati iniziali delle animazioni; data-movimento segue prefers-reduced-motion.
export type StatoMovimento = 'on' | 'off';

export function statoMovimento(riduci: boolean): StatoMovimento {
  return riduci ? 'off' : 'on';
}

export const SCRIPT_AVVIO =
  "(function(){var d=document.documentElement,r=false;try{r=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}d.setAttribute('data-js','');d.setAttribute('data-movimento',r?'off':'on')})()";
