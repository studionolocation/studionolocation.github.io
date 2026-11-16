import { expect, test } from '@playwright/test';

test.describe('come lavoriamo, servizi, sale', () => {
  test('la frase di apertura e i due blocchi', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('[data-sezione="come-lavoriamo"]');
    await expect(s.getByText('Lavoriamo su una sessione alla volta.', { exact: false })).toBeVisible();
    await expect(s.getByRole('heading', { name: 'Chi trovi in sala' })).toBeVisible();
  });

  test('quattro servizi numerati nell’ordine del prototipo', async ({ page }) => {
    await page.goto('/');
    const voci = page.locator('[data-sezione="servizi"] [data-servizio]');
    await expect(voci).toHaveCount(4);
    await expect(voci.locator('h3')).toHaveText(['Registrazione', 'Mix & Master', 'Produzione', 'Affitto sala']);
    await expect(voci.locator('[data-numero]')).toHaveText(['01', '02', '03', '04']);
  });

  test('servizi in inglese dopo il cambio lingua', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page.locator('[data-sezione="servizi"] h2')).toHaveText('What we do');
    await expect(page.locator('[data-sezione="servizi"] [data-servizio] h3').first()).toHaveText('Recording');
  });

  test('sotto i 940 px le righe dei servizi passano a due colonne', async ({ page }, info) => {
    test.skip(info.project.name.startsWith('desktop'), 'solo telefono');
    await page.goto('/');
    const colonne = await page.locator('[data-servizio]').first().evaluate((el) => getComputedStyle(el).gridTemplateColumns);
    expect(colonne.startsWith('28px')).toBe(true);
  });

  test('due sale con foto, titolo e dotazione', async ({ page }) => {
    await page.goto('/');
    const sale = page.locator('[data-sezione="sale"] [data-sala]');
    await expect(sale).toHaveCount(2);
    await expect(sale.locator('h3')).toHaveText(['Regia', 'Cabina voce']);
    await expect(sale.first().locator('img')).toHaveAttribute('alt', 'Regia');
    await expect(sale.nth(1).getByText('MXL valvolare · AT3030 · STC-2X')).toBeVisible();
  });

  test('sopra i 940 px la regia è più grande della cabina', async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('desktop'), 'solo desktop');
    await page.goto('/');
    const [regia, cabina] = await page.locator('[data-sala]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
    expect(regia).toBeGreaterThan(cabina ?? 0);
  });
});
