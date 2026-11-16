import { expect, test } from '@playwright/test';

const desktop = (nome: string) => nome.startsWith('desktop');

test.describe('attrezzatura', () => {
  test('17 voci, la prima attiva', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-voce]')).toHaveCount(17);
    await expect(page.locator('[data-voce="apollo"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('il filtro Microfoni mostra 5 voci e attiva la prima', async ({ page }) => {
    await page.goto('/');
    const filtro = page.getByRole('button', { name: 'Microfoni' });
    await filtro.click();
    await expect(filtro).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-voce]')).toHaveCount(5);
    await expect(page.locator('[data-voce="mxl"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('sopra i 620 px passando su una voce il pannello laterale cambia', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'solo desktop');
    await page.goto('/');
    await page.locator('[data-voce="wa76"]').hover();
    const pannello = page.locator('[data-pannello-attrezzatura]');
    await expect(pannello.locator('h3')).toHaveText('Warm Audio WA76');
    await expect(pannello.locator('p')).toContainText('FET');
  });

  test('da tastiera il focus sceglie la voce', async ({ page }, info) => {
    test.skip(!desktop(info.project.name), 'solo desktop');
    await page.goto('/');
    await page.locator('[data-voce="klark"]').focus();
    await expect(page.locator('[data-pannello-attrezzatura] h3')).toHaveText('Klark Teknik Parametric EQ');
    await expect(page.locator('[data-voce="klark"]')).toHaveAttribute('aria-describedby', 'descrizione-klark');
  });

  test('sul telefono il pannello si apre sotto la voce toccata', async ({ page }, info) => {
    test.skip(desktop(info.project.name), 'solo telefono');
    await page.goto('/');
    await expect(page.locator('[data-pannello-attrezzatura]')).toBeHidden();
    await page.locator('[data-voce="a7x"]').click();
    const inLinea = page.locator('[data-pannello-in-linea]');
    await expect(inLinea).toHaveCount(1);
    await expect(inLinea).toBeVisible();
    await expect(inLinea).toContainText('X-ART');
    const precedente = await inLinea.evaluate((el) => el.previousElementSibling?.getAttribute('data-voce'));
    expect(precedente).toBe('a7x');
    await expect(page.getByText('Tocca un elemento per vederlo.', { exact: false })).toBeVisible();
  });

  test('le foto prodotto non si scaricano all’apertura della pagina', async ({ page }) => {
    const richieste: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/img/gear/')) richieste.push(r.url()); });
    await page.goto('/');
    await page.waitForTimeout(1000);
    expect(richieste).toEqual([]);
  });

  // Revisione: su iPhone (WebKit non ha lo scroll anchoring) toccando una voce più in basso il pannello
  // aperto sopra si chiudeva e la voce toccata scappava in alto. Qui lo scroll anchoring si spegne apposta.
  test('sul telefono la voce toccata resta dov’era mentre il pannello sopra si chiude', async ({ page }, info) => {
    test.skip(desktop(info.project.name), 'solo telefono');
    await page.goto('/');
    await page.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
    await page.locator('[data-voce="apollo"]').click();
    await expect(page.locator('[data-pannello-in-linea]')).toBeVisible();
    const voce = page.locator('[data-voce="a7x"]');
    await voce.scrollIntoViewIfNeeded();
    const prima = await voce.evaluate((el) => el.getBoundingClientRect().top);
    await voce.click();
    await expect(page.locator('[data-pannello-in-linea]')).toContainText('X-ART');
    const dopo = await voce.evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(dopo - prima)).toBeLessThan(4);
  });
});
