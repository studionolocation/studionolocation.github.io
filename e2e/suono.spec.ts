import { expect, test } from '@playwright/test';

test.describe('suono', () => {
  test('quattro tracce, la prima caricata', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('[data-sezione="suono"]');
    await expect(s.locator('[data-traccia]')).toHaveCount(4);
    await expect(s.locator('[data-titolo-traccia]')).toHaveText('Sessione 01');
    await expect(s.locator('[data-durata]')).toHaveText('3:12');
    await expect(s.locator('[data-tempo]')).toHaveText('0:00');
  });

  test('play fa avanzare il tempo, e il pulsante diventa pausa', async ({ page }) => {
    await page.goto('/');
    const play = page.locator('[data-play]');
    await play.click();
    await expect(play).toHaveAttribute('aria-label', 'Metti in pausa');
    await expect(page.locator('[data-tempo]')).not.toHaveText('0:00', { timeout: 4000 });
  });

  test('un clic a metà forma d’onda porta a metà brano', async ({ page }) => {
    await page.goto('/');
    const onda = page.getByRole('slider');
    await onda.scrollIntoViewIfNeeded();
    const box = await onda.boundingBox();
    if (!box) throw new Error('canvas assente');
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    // Il clic cade su un pixel intero: su un canvas largo 823,6 px la metà esatta può dare 95,9 s.
    await expect(page.locator('[data-tempo]')).toHaveText(/^1:3[56]$/);
  });

  test('da tastiera la forma d’onda avanza di 5 secondi', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('slider').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-tempo]')).toHaveText('0:05');
    await expect(page.getByRole('slider')).toHaveAttribute('aria-valuenow', '5');
  });

  test('scegliere una traccia la carica e la avvia', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-traccia="2"]').click();
    await expect(page.locator('[data-titolo-traccia]')).toHaveText('Sessione 03');
    await expect(page.locator('[data-durata]')).toHaveText('3:41');
    await expect(page.locator('[data-traccia="2"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-play]')).toHaveAttribute('aria-label', 'Metti in pausa');
  });

  test('in inglese la traccia si chiama Session', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('[data-titolo-traccia]')).toHaveText('Session 01');
  });

  test('il suggerimento dice “Tocca” sul telefono e “Clicca” col mouse', async ({ page }, info) => {
    await page.goto('/');
    const s = page.locator('[data-sezione="suono"]');
    const telefono = !info.project.name.startsWith('desktop');
    await expect(s.getByText("Tocca la forma d'onda per spostarti nel brano")).toBeVisible({ visible: telefono });
    await expect(s.getByText("Clicca sulla forma d'onda per spostarti nel brano")).toBeVisible({ visible: !telefono });
  });
});
