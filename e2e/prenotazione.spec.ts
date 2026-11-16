import { expect, test, type Page } from '@playwright/test';

// Lo scorrimento dolce verso #prenota attraversa quasi tutta la pagina e sotto carico dura parecchio:
// si interagisce a pagina ferma, non mentre il calendario scorre sotto il puntatore.
async function apriPrenota(page: Page) {
  await page.goto('/#prenota');
  await page.waitForFunction(
    () => new Promise<boolean>((ok) => { const y = window.scrollY; setTimeout(() => ok(y > 0 && Math.abs(window.scrollY - y) < 1), 200); }),
  );
}

async function compila(page: Page) {
  await apriPrenota(page);
  await page.locator('[data-giorno]:not([disabled])').first().click();
  await page.locator('[data-orario="15:00"]').click();
  await page.getByPlaceholder('Nome e cognome').fill('Mario Rossi');
  await page.getByPlaceholder('Numero WhatsApp').fill('333 123 4567');
}

const testoDelLink = async (page: Page) => {
  const href = (await page.locator('a[data-invio]').getAttribute('href')) ?? '';
  return decodeURIComponent(href.split('?text=')[1] ?? '');
};

test.describe('prenotazione', () => {
  // Giorno e ora fissi, nel fuso dello studio: per oggi il modulo mostra solo gli orari non ancora
  // iniziati, e con l'ora vera i test sulle 10 o sulle 15 dipenderebbero da quando girano.
  test.use({ timezoneId: 'Europe/Rome' });

  // WhatsApp non si apre davvero: la scheda nuova riceve una pagina locale.
  test.beforeEach(async ({ context, page }) => {
    await context.route('https://wa.me/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>wa</p>' }));
    await page.clock.setFixedTime(new Date('2026-10-01T09:00:00+02:00'));
  });

  test('oggi restano solo gli orari non ancora iniziati; gli altri giorni li hanno tutti', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-01T19:30:00+02:00'));
    await apriPrenota(page);
    await page.locator('[data-giorno="2026-10-01"]').click();
    await expect(page.locator('[data-orario]')).toHaveText(['20:00', '21:00', '22:00']);
    await page.locator('[data-giorno="2026-10-02"]').click();
    await expect(page.locator('[data-orario]')).toHaveCount(12);
  });

  test('a sera, finiti gli orari, si spegne anche il giorno di oggi', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-10-01T22:30:00+02:00'));
    await apriPrenota(page);
    const oggi = page.locator('[data-giorno="2026-10-01"]');
    await expect(oggi).toBeDisabled();
    await expect(oggi).toHaveAttribute('aria-label', /orari finiti$/);
    await expect(page.locator('[data-giorno="2026-10-02"]')).toBeEnabled();
  });

  test('giorno, ora, nome e numero bastano: il link WhatsApp porta la richiesta', async ({ page }) => {
    await compila(page);
    const invio = page.locator('a[data-invio]');
    await expect(invio).toHaveAttribute('href', /^https:\/\/wa\.me\/390000000000\?text=/);
    await expect(invio).toHaveAttribute('target', '_blank');
    await expect(invio).toHaveText('Invia su WhatsApp');
    const testo = await testoDelLink(page);
    expect(testo).toContain('Ora: 15:00');
    expect(testo).toContain('Nome: Mario Rossi');
    expect(testo).toContain('Numero: +393331234567');
    await expect(page.locator('[data-riepilogo]')).toHaveText(/^\d{2}\/\d{2}\/\d{4} · 15:00$/);
  });

  test('senza ora o con un numero non valido il pulsante resta disattivo', async ({ page }) => {
    await apriPrenota(page);
    await expect(page.locator('button[data-invio]')).toBeDisabled();
    await page.locator('[data-giorno]:not([disabled])').first().click();
    await page.getByPlaceholder('Nome e cognome').fill('Mario Rossi');
    await page.getByPlaceholder('Numero WhatsApp').fill('123');
    await page.getByPlaceholder('Nome e cognome').focus();
    await expect(page.locator('button[data-invio]')).toBeDisabled();
    await expect(page.getByText('Controlla il numero', { exact: false })).toBeVisible();
  });

  test('gli orari restano spenti finché non si sceglie un giorno', async ({ page }) => {
    await apriPrenota(page);
    await expect(page.locator('[data-orari]')).toHaveAttribute('inert', '');
    await page.locator('[data-giorno]:not([disabled])').first().click();
    await expect(page.locator('[data-orari]')).not.toHaveAttribute('inert', '');
  });

  test('non si torna ai mesi passati; avanti e indietro funzionano', async ({ page }) => {
    await apriPrenota(page);
    const indietro = page.getByRole('button', { name: 'Mese precedente' });
    const avanti = page.getByRole('button', { name: 'Mese successivo' });
    await expect(indietro).toBeDisabled();
    const mese = (await page.locator('[data-mese]').textContent()) ?? '';
    await avanti.click();
    await expect(page.locator('[data-mese]')).not.toHaveText(mese);
    await expect(indietro).toBeEnabled();
    await indietro.click();
    await expect(page.locator('[data-mese]')).toHaveText(mese);
  });

  test('cambiare lingua a modulo compilato non perde niente', async ({ page }) => {
    await compila(page);
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page.getByPlaceholder('Full name')).toHaveValue('Mario Rossi');
    await expect(page.getByPlaceholder('WhatsApp number')).toHaveValue('333 123 4567');
    await expect(page.locator('[data-orario="15:00"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await testoDelLink(page)).toContain('Time: 15:00');
  });

  test('dopo l’invio compaiono le alternative; "Nuova richiesta" torna al modulo con i dati', async ({ page }) => {
    await compila(page);
    const [scheda] = await Promise.all([page.context().waitForEvent('page'), page.locator('a[data-invio]').click()]);
    await scheda.close();
    const esito = page.locator('[data-esito="whatsapp"]');
    await expect(esito).toBeVisible();
    await expect(esito.getByRole('link', { name: /Scrivici su Instagram/ })).toHaveAttribute('href', 'https://www.instagram.com/nolocation.studio/');
    await expect(esito.getByRole('link', { name: /Scrivici via email/ })).toHaveAttribute('href', /^mailto:studionolocation@gmail\.com\?subject=/);
    await esito.getByRole('button', { name: 'Nuova richiesta' }).click();
    await expect(page.getByPlaceholder('Nome e cognome')).toHaveValue('Mario Rossi');
  });

  // Revisione: da tastiera, dopo l'invio il link spariva e il focus finiva sul body.
  test('inviando da tastiera il focus passa all’esito', async ({ page }) => {
    await compila(page);
    await page.locator('a[data-invio]').focus();
    const [scheda] = await Promise.all([page.context().waitForEvent('page'), page.keyboard.press('Enter')]);
    await scheda.close();
    await expect(page.locator('[data-esito="whatsapp"] h3')).toBeFocused();
  });

  test('un doppio tocco apre una sola scheda', async ({ page }) => {
    await compila(page);
    let schede = 0;
    page.context().on('page', () => { schede++; });
    const prima = page.context().waitForEvent('page');
    await page.locator('a[data-invio]').dblclick();
    await prima; // la prima scheda si apre sempre: si aspetta l'evento, non un tempo fisso
    await page.waitForTimeout(1000); // margine per un'eventuale seconda scheda
    expect(schede).toBe(1);
  });

  test('sul telefono i campi sono a 16 px e le scelte alte almeno 44 px', async ({ page }, info) => {
    test.skip(info.project.name.startsWith('desktop'), 'solo telefono');
    await apriPrenota(page);
    expect(await page.getByPlaceholder('Nome e cognome').evaluate((el) => getComputedStyle(el).fontSize)).toBe('16px');
    const servizio = await page.getByRole('button', { name: 'Registrazione', exact: true }).evaluate((el) => el.getBoundingClientRect().height);
    expect(servizio).toBeGreaterThanOrEqual(44);
    await page.locator('[data-giorno]:not([disabled])').first().click();
    const ora = await page.locator('[data-orario="10:00"]').evaluate((el) => el.getBoundingClientRect().height);
    expect(ora).toBeGreaterThanOrEqual(44);
  });

  test('il link all’informativa segue la lingua', async ({ page }) => {
    await apriPrenota(page);
    await expect(page.getByRole('link', { name: 'Informativa privacy' })).toHaveAttribute('href', '/privacy/');
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/en/privacy/');
  });

  // Spec §2.6: nome e numero WhatsApp, poi si invia. Il facoltativo non sta in mezzo agli obbligatori.
  test('i campi obbligatori vengono prima: nome, numero WhatsApp, poi email facoltativa', async ({ page }) => {
    await apriPrenota(page);
    const nomi = await page.locator('[data-sezione="prenota"] form input').evaluateAll((els) => els.map((e) => e.getAttribute('name')));
    expect(nomi).toEqual(['nome', 'telefono', 'email']);
  });
});

test.describe('prenotazione senza JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('spiega come contattare lo studio', async ({ page }) => {
    await page.goto('/');
    // getByText non cerca dentro <noscript>: si punta al paragrafo, che con JS spento è un elemento vero.
    const avviso = page.locator('noscript p');
    await expect(avviso).toBeVisible();
    await expect(avviso).toContainText('Per prenotare da qui serve JavaScript');
  });
});
