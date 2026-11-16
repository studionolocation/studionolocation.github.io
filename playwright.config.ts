import { defineConfig, devices } from '@playwright/test';

// E2E_DEV=1 usa next dev (rapido, per lavorare); altrimenti la build statica servita da serve,
// in out-e2e, separata da out/ che è la build da pubblicare.
// Porta poco comune: la 3100 la usa anche un altro progetto su questa macchina. E2E_PORTA la cambia.
const porta = Number(process.env.E2E_PORTA ?? 3417);
const base = `http://localhost:${porta}`;
const sviluppo = process.env.E2E_DEV === '1';

const UA_INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0.0.28.85 (iPhone15,2; iOS 18_5; it_IT; it; scale=3.00; 1179x2556; 0)';

export default defineConfig({
  testDir: './e2e',
  // Playwright svuota la sua cartella a ogni esecuzione: in una sottocartella, così le foto di
  // npm run prototipo e npm run confronto (test-results/prototipo, test-results/confronto) restano.
  outputDir: 'test-results/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // Pagina animata a tutto schermo in rendering software: con un worker per core (11 su 22)
  // i browser si contendono CPU e memoria e i test sforano. Pochi worker e tempi larghi;
  // E2E_WORKERS permette di salire su una macchina scarica.
  workers: process.env.CI ? 2 : Number(process.env.E2E_WORKERS ?? 2),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  // Traccia senza screencast: le istantanee DOM bastano per il debug, e i fotogrammi di una pagina
  // animata a tutto schermo facevano sforare la chiusura del contesto.
  use: { baseURL: base, trace: { mode: 'retain-on-failure', screenshots: false, snapshots: true } },
  webServer: {
    command: sviluppo ? `npx next dev -p ${porta}` : `npm run build && npx serve out-e2e -l ${porta} -n`,
    url: base,
    // Mai riusare un server già acceso per la build statica: se la porta è occupata da altro, meglio
    // fallire subito che provare il sito sbagliato. Con next dev (E2E_DEV=1) il riuso fa comodo.
    reuseExistingServer: sviluppo,
    timeout: 300_000,
    env: {
      NOLO_DIST: 'out-e2e',
      NEXT_PUBLIC_PRENOTAZIONI: 'whatsapp',
      NEXT_PUBLIC_WHATSAPP: '+390000000000',
      NEXT_PUBLIC_SITO_URL: 'https://nolocation.test',
    },
  },
  projects: [
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-390', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    {
      name: 'instagram-iphone',
      use: { ...devices['Pixel 7'], userAgent: UA_INSTAGRAM, viewport: { width: 390, height: 664 }, deviceScaleFactor: 3 },
    },
    { name: 'desktop-1440-rm', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: 'reduce' } } },
    { name: 'mobile-390-rm', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, contextOptions: { reducedMotion: 'reduce' } } },
    // Su iPhone ogni browser, compreso quello di Instagram, è WebKit: i progetti sopra sono tutti Chromium.
    // Facoltativo perché il browser va scaricato una volta: npx playwright install webkit, poi E2E_WEBKIT=1.
    ...(process.env.E2E_WEBKIT === '1'
      ? [{ name: 'instagram-webkit', use: { ...devices['iPhone 13'], userAgent: UA_INSTAGRAM } }]
      : []),
  ],
});
