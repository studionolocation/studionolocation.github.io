# Nolocation Studio — sito

Sito pubblico dello studio di registrazione Nolocation (Via Luigi Cislaghi 26, Milano): una pagina sola, in italiano (`/`) e inglese (`/en/`), con una pagina privacy per lingua. Nasce dal prototipo `Nolocation.dc.html` di Claude Design (`../v0-html-nolocation/project/`).

È un export statico di Next.js: niente server e niente database, e si pubblica su qualsiasi hosting statico. Le richieste di prenotazione partono su WhatsApp. Quando Spaziora avrà la sua API pubblica, passeranno da lì.

## Avvio

Serve Node ≥ 20.9.

```bash
npm install
npm run dev
```

In sviluppo il sito gira su http://localhost:3000. Il modulo di prenotazione è in modalità `mock`, quindi non apre WhatsApp.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | rigenera le immagini se servono, poi avvia `next dev` |
| `npm run build` | rigenera le immagini, poi scrive l'export statico in `out/` |
| `npm run lint` · `npm run typecheck` · `npm test` | ESLint, TypeScript, test unitari (Vitest) |
| `npm run e2e` | test end-to-end (Playwright) su una build statica in `out-e2e/`: desktop, telefono, browser di Instagram, movimento ridotto |
| `npm run verifica` | tutto quanto sopra, in fila; è il controllo prima di ogni consegna |
| `npm run immagini` | solo la pipeline delle immagini |
| `npm run prototipo` | fotografa il prototipo sezione per sezione; serve la rete, perché il prototipo carica React da unpkg |
| `npm run confronto` | dopo `npm run build`: prototipo e sito affiancati, in `test-results/confronto/` |

Opzioni degli e2e:

| Variabile | Effetto |
|---|---|
| `E2E_WORKERS=4` | più parallelismo. Il default è 2, perché le pagine animate in rendering software saturano la CPU |
| `E2E_PORTA` | cambia la porta del server di prova, di default 3417. Il server non viene mai riusato: se la porta è occupata, i test falliscono subito invece di provare un altro sito |
| `E2E_WEBKIT=1` | aggiunge il progetto `instagram-webkit`, un iPhone con lo user agent di Instagram. Su iPhone ogni browser, compreso quello di Instagram, è WebKit, mentre gli altri progetti sono Chromium. Il browser va scaricato una volta con `npx playwright install webkit` |
| `E2E_DEV=1` | usa `next dev` invece della build statica: più rapido mentre si lavora |

## Configurazione

Le variabili sono in `.env.example`. In produzione si impostano nell'hosting, mai in un `.env` caricato col deploy.

| Variabile | Uso |
|---|---|
| `NEXT_PUBLIC_PRENOTAZIONI` | `whatsapp` (default in build), `mock` (default in sviluppo), `spaziora` |
| `NEXT_PUBLIC_WHATSAPP` | numero dello studio col prefisso, es. `+39 333 123 4567`. Sovrascrive `content/sito.json`. Senza `+` o `00` la build si ferma: nel formato dei link wa.me (`393331234567`) porterebbe a una chat sbagliata |
| `NEXT_PUBLIC_SITO_URL` | dominio senza barra finale. Senza dominio non escono canonical, hreflang, sitemap e Open Graph |
| `NEXT_PUBLIC_SPAZIORA_URL` · `NEXT_PUBLIC_SPAZIORA_STUDIO` | solo per la modalità `spaziora` (spec, Allegato A) |

Senza numero WhatsApp, il modulo ripiega su un'email precompilata.

## Contenuti

Tutti i testi visibili sono in `content/*.json`, nella forma `{ "it": "…", "en": "…" }`. I tipi sono in `content/tipi.ts`, e `npm test` controlla che ogni testo ci sia in entrambe le lingue.

| File | Contiene |
|---|---|
| `testi.json` | testi delle sezioni, del modulo e dei metadati |
| `sito.json` | indirizzo, email, Instagram, WhatsApp, dominio, orari, interruttori (sfondo, grana, player, ospiti) |
| `attrezzatura.json` · `ospiti.json` · `tracce.json` | attrezzatura con immagini, artisti con ID Spotify, tracce del player |
| `privacy.json` | informativa, ancora in bozza |

Nei contenuti non ci sono termini economici (€, prezzo, tariffa, pagamento, saldo, rimborso, fattura, IVA). Un test fallisce se ne compare uno.

## Immagini

Gli originali stanno in `media/`:
- `studio/`: foto;
- `gear/`: attrezzatura su fondo trasparente;
- `logo-mark.svg` e `logo-wordmark.svg`: file del cliente.

`npm run immagini`, eseguito anche da `dev` e `build`, genera:
- `public/img/`: varianti AVIF e WebP, senza metadati EXIF;
- `public/og.jpg`: anteprima per i social, 1200×630;
- `app/apple-icon.png`: icona per la schermata Home di iOS.

Il manifest `lib/immagini.generato.json` tiene l'hash di ogni originale insieme alla ricetta di codifica (larghezze, formati, qualità), così si ricodifica solo ciò che è cambiato. Le varianti sono in git: la build sull'hosting di norma non codifica nulla e non carica nemmeno sharp.

Per aggiungere una foto, mettila in `media/studio/`, richiamala dal JSON come `studio/<nome>` e lancia `npm run immagini`.

## Prenotazioni

Il modulo va in quattro passi: giorno, ora, nome e numero, invio. Per oggi mostra solo gli orari non ancora iniziati; finiti quelli, anche il giorno si spegne. Il servizio dietro dipende da `NEXT_PUBLIC_PRENOTAZIONI` (`lib/prenotazione/`):

| Modalità | Comportamento |
|---|---|
| `whatsapp` | un link `wa.me` col messaggio già scritto: sempre un vero `<a>`, anche nel browser di Instagram |
| `spaziora` | disponibilità e richieste attraverso l'API pubblica di Spaziora, ancora da costruire lato Spaziora (contratto nell'Allegato A della spec) |
| `mock` | solo sviluppo: simula l'invio |

## Privacy

Spotify e Google Maps si caricano solo dopo un clic ("Carica il player di Spotify", "Mostra la mappa"). La scelta resta nel browser e si revoca dalle pagine privacy, in "Le tue scelte". Il sito:
- non usa cookie propri;
- non fa analytics;
- usa i font ospitati dal sito stesso, non Google Fonts.

## Senza JavaScript

Il sito si legge anche senza JavaScript, o se il bundle non arriva:
- l'entrata dell'hero è tutta in CSS, quindi titolo e "Prenota" compaiono col primo disegno;
- una rete di sicurezza CSS scopre gli altri testi dopo 6 s;
- senza JavaScript le risposte delle FAQ sono aperte;
- la prenotazione spiega come scrivere allo studio.

## Pubblicazione

`npm run build` scrive `out/`, che si carica su qualsiasi hosting statico. Il sito si pubblica su GitHub Pages con `.github/workflows/pages.yml`: a ogni push su `main` il workflow esegue lint, typecheck, test e build, poi pubblica `out/`.

- Il sito deve stare alla radice dell'indirizzo: repository `<account>.github.io` oppure un dominio proprio. In una sottocartella (`<account>.github.io/<repo>/`) immagini e link si rompono, perché il codice usa percorsi assoluti e non ha `basePath`.
- Con un account GitHub gratuito il repository deve essere pubblico.
- In Settings → Pages la sorgente è "GitHub Actions".
- Le variabili `NEXT_PUBLIC_*` vanno in Settings → Secrets and variables → Actions → **Variables** (sono pubbliche, finiscono nel bundle).
- GitHub Pages non permette intestazioni HTTP proprie (CSP, Referrer-Policy).
## Struttura

```
app/                 route: (it)/ e (en)/en/ con i loro layout, privacy, 404, sitemap, robots, icone
components/sezioni/  una sezione della pagina per file, nell'ordine del prototipo
components/…         guscio del sito, prenotazione, consenso, sfondo, primitive
content/             testi e dati in JSON, con i tipi
lib/                 movimento, calendario, prenotazione, consenso, metadati, configurazione
scripts/             immagini, foto del prototipo, confronto visivo
e2e/ · tests/unit/   Playwright e Vitest
```
