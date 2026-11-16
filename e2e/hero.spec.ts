import { expect, test } from '@playwright/test';

test.describe('hero e nastro', () => {
  test('titolo, testo e pulsanti', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/NO\s*LOCATION/);
    await expect(page.getByRole('link', { name: 'Prenota una sessione' })).toHaveAttribute('href', '#prenota');
    await expect(page.getByRole('link', { name: 'Ascolta', exact: true })).toHaveAttribute('href', '#suono');
    await expect(page.getByText('Slot dalle 10:00 alle 22:00 — Via Luigi Cislaghi 26, Milano')).toBeVisible();
  });

  test('sopra i 620 px l’hero è alto come nel prototipo: finestra + 150 px', async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('desktop'), 'solo desktop');
    await page.goto('/');
    const h = await page.locator('[data-sezione="hero"]').evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.abs(h - 1050)).toBeLessThanOrEqual(2);
  });

  test('su telefono e nel browser di Instagram titolo e “Prenota una sessione” stanno nella prima schermata', async ({ page }, info) => {
    test.skip(info.project.name.startsWith('desktop'), 'solo telefono');
    await page.goto('/');
    const altezza = page.viewportSize()?.height ?? 0;
    const cta = await page.getByRole('link', { name: 'Prenota una sessione' }).boundingBox();
    const titolo = await page.getByRole('heading', { level: 1 }).boundingBox();
    expect(cta && cta.y + cta.height).toBeLessThanOrEqual(altezza);
    expect(titolo && titolo.y).toBeGreaterThanOrEqual(62);
  });

  test('a 320 px il titolo e il marchio restano dentro lo schermo', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const destra = await page.locator('h1 svg').evaluate((el) => el.getBoundingClientRect().right);
    expect(destra).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test('la foto dell’hero ha AVIF e priorità alta', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-sezione="hero"] img')).toHaveAttribute('fetchpriority', 'high');
    await expect(page.locator('[data-sezione="hero"] source[type="image/avif"]')).toHaveCount(1);
  });

  test('il nastro scorre col movimento e sta fermo con movimento ridotto', async ({ page }, info) => {
    await page.goto('/');
    const nastro = page.locator('[data-sezione="nastro"] [data-scorrevole]');
    await page.waitForTimeout(300);
    const prima = await nastro.evaluate((el) => el.style.transform);
    await page.waitForTimeout(600);
    const dopo = await nastro.evaluate((el) => el.style.transform);
    if (info.project.name.endsWith('-rm')) expect(dopo).toBe(prima);
    else expect(dopo).not.toBe(prima);
  });

  // Revisione: il giro si chiudeva a metà di scrollWidth, che ignora lo spazio fra le due copie: salto di 22 px.
  test('il nastro si riavvolge esattamente sulla seconda copia, senza scatti', async ({ page }, info) => {
    test.skip(info.project.name.endsWith('-rm'), 'fermo con movimento ridotto');
    await page.goto('/');
    const nastro = page.locator('[data-sezione="nastro"] [data-scorrevole]');
    await expect(nastro).toHaveAttribute('data-periodo', /^\d/);
    const [periodo, distanza] = await nastro.evaluate((el) => {
      const [a, b] = [...el.children] as HTMLElement[];
      return [Number(el.getAttribute('data-periodo')), (b?.offsetLeft ?? 0) - (a?.offsetLeft ?? 0)];
    });
    expect(periodo).toBe(distanza);
  });
});
