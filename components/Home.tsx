import { sito } from '@/lib/contenuti';
import { Attrezzatura } from '@/components/sezioni/Attrezzatura';
import { ComeLavoriamo } from '@/components/sezioni/ComeLavoriamo';
import { Contatti } from '@/components/sezioni/Contatti';
import { Faq } from '@/components/sezioni/Faq';
import { Hero } from '@/components/sezioni/Hero';
import { Nastro } from '@/components/sezioni/Nastro';
import { Ospiti } from '@/components/sezioni/Ospiti';
import { Prenotazione } from '@/components/sezioni/Prenotazione';
import { Sale } from '@/components/sezioni/Sale';
import { Sequenza } from '@/components/sezioni/Sequenza';
import { Servizi } from '@/components/sezioni/Servizi';
import { Suono } from '@/components/sezioni/Suono';

// Le sezioni della home, nell'ordine del prototipo.
export function Home() {
  return (
    <>
      <Hero />
      <Nastro />
      <Sequenza />
      <ComeLavoriamo />
      <Servizi />
      <Sale />
      <Attrezzatura />
      {sito.suono.visibile && <Suono />}
      {sito.ospiti.visibile && <Ospiti />}
      <Faq />
      <Prenotazione />
      <Contatti />
    </>
  );
}
