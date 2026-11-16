import { expect, test, type Locator } from '@playwright/test';

// Opacità effettiva, genitori compresi: per Playwright un elemento a opacità 0 è "visibile".
const opacita = (l: Locator) =>
  l.evaluate((el) => {
    let o = 1;
    for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
    return o;
  });

// Il titolo che sale da una maschera è leggibile quando la maschera non è più spostata in verticale
// (a fine animazione il browser la riporta come matrice identità, non come "none").
const salito = (l: Locator) =>
  l.locator('[data-maschera]').evaluate((el) => Math.abs(new DOMMatrixReadOnly(getComputedStyle(el).transform).m42) < 0.5);

test.describe('resilienza', () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name.endsWith('-rm'), 'con movimento ridotto non ci sono stati nascosti');
  });

  // Revisione: chi arriva da Instagram con una rete lenta vedeva la prima schermata vuota fino all'idratazione.
  test('l’hero entra senza aspettare JavaScript', async ({ page }) => {
    await page.route('**/_next/static/chunks/*.js', async (r) => {
      await new Promise((ok) => setTimeout(ok, 8000));
      await r.continue().catch(() => {});
    });
    await page.goto('/', { waitUntil: 'commit' });
    await expect.poll(() => opacita(page.getByRole('link', { name: 'Prenota una sessione' })), { timeout: 3000 }).toBeGreaterThan(0.99);
    await expect.poll(() => salito(page.locator('h1')), { timeout: 3000 }).toBe(true);
  });

  // Revisione: se il bundle non arriva (rete che cade dopo l'HTML), i testi restavano nascosti per sempre.
  test('se il JavaScript non arriva, dopo qualche secondo i testi compaiono comunque', async ({ page }) => {
    await page.route('**/_next/static/chunks/*.js', (r) => r.abort());
    await page.goto('/');
    await page.waitForTimeout(6500);
    await expect.poll(() => salito(page.locator('[data-sezione="faq"] h2'))).toBe(true);
    await expect.poll(() => opacita(page.locator('[data-sezione="servizi"] [data-rivela="dissolvenza"]').first())).toBeGreaterThan(0.99);
  });
});

test.describe('senza JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  // Revisione: senza JS le risposte delle FAQ erano chiuse e nascoste ai lettori di schermo, senza modo di aprirle.
  test('le risposte delle FAQ si leggono e non sono nascoste ai lettori di schermo', async ({ page }) => {
    await page.goto('/');
    const risposta = page.locator('[data-risposta]').first();
    expect(await risposta.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(20);
    await expect(risposta).not.toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByText('Scegli data e ora qui sul sito e lasci il tuo numero WhatsApp', { exact: false })).toBeVisible();
  });
});
