import { expect, test, type Page } from '@playwright/test';

async function vaiAlProgresso(page: Page, p: number) {
  const { top, corsa } = await page.locator('[data-sezione="sequenza"]').evaluate((el) => ({
    top: el.getBoundingClientRect().top + window.scrollY,
    corsa: (el as HTMLElement).offsetHeight - window.innerHeight,
  }));
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + corsa * p);
}

test.describe('sequenza', () => {
  test('scorrendo cambia didascalia, e resta visibile una sola foto', async ({ page }) => {
    await page.goto('/');
    const titolo = page.locator('[data-sezione="sequenza"] [data-didascalia-titolo]');
    await vaiAlProgresso(page, 0);
    await expect(titolo).toHaveText('Dove siamo');
    await vaiAlProgresso(page, 0.6);
    await expect(titolo).toHaveText('La cabina', { timeout: 5000 });
    await expect(page.locator('[data-sezione="sequenza"] [data-didascalia-numero]')).toHaveText('03');
    await page.waitForTimeout(900);
    const visibili = await page
      .locator('[data-sezione="sequenza"] [data-fotogramma]')
      .evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity === '1').length);
    expect(visibili).toBe(1);
  });

  test('la didascalia segue la lingua', async ({ page }) => {
    await page.goto('/');
    await vaiAlProgresso(page, 0.3);
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page.locator('[data-sezione="sequenza"] [data-didascalia-titolo]')).toHaveText('The control room', { timeout: 5000 });
  });

  test('i quattro tempi sono leggibili dai lettori di schermo', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-sezione="sequenza"] ol li')).toHaveCount(4);
    await expect(page.locator('[data-sezione="sequenza"] [data-didascalia]')).toHaveAttribute('aria-hidden', 'true');
  });

  test('con movimento ridotto la tenda non parte', async ({ page }, info) => {
    test.skip(!info.project.name.endsWith('-rm'), 'solo movimento ridotto');
    await page.goto('/');
    await vaiAlProgresso(page, 0.6);
    await expect(page.locator('[data-sezione="sequenza"] [data-didascalia-titolo]')).toHaveText('La cabina');
    const tenda = await page.locator('[data-sezione="sequenza"] [data-tenda]').evaluate((el) => el.style.transform);
    expect(tenda).toBe('translate3d(-101%, 0px, 0px)');
  });
});
