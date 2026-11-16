import { expect, test, type Page } from '@playwright/test';

// Finché le sezioni non ci sono la pagina non scorre: un'altezza minima di prova, innocua dopo.
const allunga = (page: Page) => page.addStyleTag({ content: 'main#contenuto{min-height:400vh}' });

test.describe('testata e lingua', () => {
  test('la home è in italiano, /en/ in inglese, ognuna col suo lang', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.getByRole('link', { name: 'Prenota', exact: true })).toBeVisible();
    await page.goto('/en/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('link', { name: 'Book', exact: true })).toBeVisible();
  });

  test('il cambio lingua avviene sul posto: URL, lang, titolo, stessa posizione', async ({ page }) => {
    await page.goto('/');
    await allunga(page);
    await page.evaluate(() => window.scrollTo({ top: 1800, behavior: 'instant' }));
    await page.waitForTimeout(200);
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(/Recording studio in Milan/);
    await expect(page.getByRole('link', { name: 'Book', exact: true })).toBeVisible();
    expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(1800);
    await page.getByRole('link', { name: 'IT', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  });

  test('la testata si riempie dopo 40 px di scroll', async ({ page }) => {
    await page.goto('/');
    await allunga(page);
    const testata = page.locator('header[data-sezione="testata"]');
    await expect(testata).not.toHaveAttribute('data-piena', '');
    await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
    await expect(testata).toHaveAttribute('data-piena', '');
  });

  test('il link "Vai al contenuto" porta al contenuto principale', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Vai al contenuto' })).toBeFocused();
    await expect(page.locator('main#contenuto')).toHaveCount(1);
  });

  test('su telefono il menu sparisce, restano lingua e Prenota con aree di tocco ≥ 44 px', async ({ page }, info) => {
    test.skip(!info.project.name.includes('390') && !info.project.name.includes('instagram'), 'solo telefono');
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Sezioni del sito' })).toBeHidden();
    for (const nome of ['IT', 'EN', 'Prenota']) {
      const area = await page.getByRole('link', { name: nome, exact: true }).evaluate((el) => {
        const r = getComputedStyle(el, '::after');
        return { w: parseFloat(r.width), h: parseFloat(r.height) };
      });
      expect(area.w, nome).toBeGreaterThanOrEqual(44);
      expect(area.h, nome).toBeGreaterThanOrEqual(44);
    }
    await expect(page.getByRole('link', { name: 'Prenota', exact: true })).toBeVisible();
  });

  // Revisione: "/" → "Prenota una sessione" → EN → Indietro riportava l'URL a "/" ma lasciava tutto in inglese.
  test('tornando indietro dopo il cambio lingua, la lingua segue l’indirizzo', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Prenota una sessione' }).click();
    await expect(page).toHaveURL(/\/#prenota$/);
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/#prenota$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.getByRole('link', { name: 'Prenota una sessione' })).toBeVisible();
  });

  test('Ctrl/Cmd-clic su EN apre l’inglese in una nuova scheda e lascia questa in italiano', async ({ page, context }, info) => {
    test.skip(!info.project.name.startsWith('desktop'), 'solo col mouse');
    await page.goto('/');
    const [nuova] = await Promise.all([
      context.waitForEvent('page'),
      page.getByRole('link', { name: 'EN', exact: true }).click({ modifiers: ['ControlOrMeta'] }),
    ]);
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await nuova.waitForLoadState();
    expect(new URL(nuova.url()).pathname).toBe('/en/');
  });

  test('il marchio nella testata è chiaro (#E0E2DF), non nero come nel prototipo', async ({ page }) => {
    await page.goto('/');
    const fill = await page.locator('header[data-sezione="testata"] svg').first().evaluate((el) => getComputedStyle(el).fill);
    expect(fill).toBe('rgb(224, 226, 223)');
  });
});
