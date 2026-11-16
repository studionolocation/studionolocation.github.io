'use client';

import { testi } from '@/lib/contenuti';
import { useLingua } from '@/lib/lingua';

// Piè di pagina (righe 532–539): niente "Area studio" (l'area riservata non esiste), "Privacy" è un link.
export function PieDiPagina() {
  const { t, lingua } = useLingua();
  const f = testi.piede;
  return (
    <footer data-sezione="piede" className="relative border-t border-t-filetto px-margine pt-[clamp(40px,5vw,64px)] pb-[26px]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-[14px] font-mono text-[11px] text-etichetta">
        <span suppressHydrationWarning>© {new Date().getFullYear()} {f.copyright}</span>
        <a href={lingua === 'en' ? '/en/privacy/' : '/privacy/'} className="text-etichetta hover:text-testo">{f.privacy}</a>
        <span>{t(f.appuntamento)}</span>
      </div>
    </footer>
  );
}
