import { expect, test } from '@playwright/test';

test.describe('faq', () => {
  test('sei domande, tutte chiuse', async ({ page }) => {
    await page.goto('/');
    const domande = page.locator('[data-sezione="faq"] button[aria-expanded]');
    await expect(domande).toHaveCount(6);
    for (const d of await domande.all()) await expect(d).toHaveAttribute('aria-expanded', 'false');
  });

  test('se ne apre una alla volta, e un secondo clic la richiude', async ({ page }) => {
    await page.goto('/');
    const prima = page.getByRole('button', { name: 'Come prenoto?' });
    const seconda = page.getByRole('button', { name: 'Posso venire con il mio fonico?' });
    await prima.click();
    await expect(prima).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq-risposta-0')).toHaveAttribute('aria-hidden', 'false');
    await expect.poll(() => page.locator('#faq-risposta-0').evaluate((el) => el.clientHeight)).toBeGreaterThan(20);
    await seconda.click();
    await expect(seconda).toHaveAttribute('aria-expanded', 'true');
    await expect(prima).toHaveAttribute('aria-expanded', 'false');
    await seconda.click();
    await expect(seconda).toHaveAttribute('aria-expanded', 'false');
  });

  test('da tastiera si apre con Invio', async ({ page }) => {
    await page.goto('/');
    const domanda = page.getByRole('button', { name: 'Si può fumare dentro?' });
    await domanda.focus();
    await page.keyboard.press('Enter');
    await expect(domanda).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq-risposta-5')).toContainText('chiude la sessione sul posto.');
  });

  test('cambiando lingua con una risposta aperta, la risposta resta leggibile per intero', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Per quanto tempo tenete i file?' }).click();
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    const risposta = page.locator('[data-risposta]').filter({ hasText: 'We keep backups for 30 days' });
    await expect(risposta).toHaveAttribute('aria-hidden', 'false');
    // Finita l'animazione l'altezza passa ad auto: la risposta non resta tagliata.
    await expect.poll(() => risposta.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
  });
});
