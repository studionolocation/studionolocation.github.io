import { expect, test, type Page } from '@playwright/test';

// Nessuna richiesta vera verso Spotify: le intercettiamo e rispondiamo in locale.
async function intercettaSpotify(page: Page) {
  const chiamate: string[] = [];
  await page.route('**/open.spotify.com/**', (r) => { chiamate.push(r.request().url()); return r.fulfill({ status: 200, body: '<html></html>' }); });
  return chiamate;
}

test.describe('ospiti', () => {
  test('sette ospiti con la precisazione che non sono artisti dello studio', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('[data-sezione="ospiti"]');
    await expect(s.locator('[data-ospite]')).toHaveCount(7);
    await expect(s.getByText('I brani sui loro profili non vengono dalle nostre sessioni', { exact: false })).toBeVisible();
  });

  test('nessuna richiesta a Spotify prima del clic, neanche arrivando alla sezione', async ({ page }) => {
    const chiamate = await intercettaSpotify(page);
    await page.goto('/');
    await page.locator('[data-sezione="ospiti"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(chiamate).toEqual([]);
    await expect(page.locator('[data-sezione="ospiti"] iframe')).toHaveCount(0);
  });

  test('un clic carica tutti e sette i player, e la scelta resta al ricaricamento', async ({ page }) => {
    await intercettaSpotify(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Carica il player di Spotify' }).first().click();
    const iframe = page.locator('[data-sezione="ospiti"] iframe');
    await expect(iframe).toHaveCount(7);
    await expect(iframe.first()).toHaveAttribute('src', /open\.spotify\.com\/embed\/artist\/1cGvu8S2MrgGkQ3B8FFV1l/);
    await page.reload();
    await expect(page.locator('[data-sezione="ospiti"] iframe')).toHaveCount(7);
  });

  test('il profilo si apre su Spotify in una nuova scheda, senza embed', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: 'Apri su Spotify ↗' }).first();
    await expect(link).toHaveAttribute('href', 'https://open.spotify.com/artist/1cGvu8S2MrgGkQ3B8FFV1l');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  });

  test('l’anteprima è alta quanto il player: al consenso la pagina non salta', async ({ page }) => {
    await intercettaSpotify(page);
    await page.goto('/');
    const altezza = async (selettore: string) =>
      page.locator(selettore).first().evaluate((el) => el.getBoundingClientRect().height);
    expect(await altezza('[data-anteprima-spotify]')).toBe(152);
    await page.getByRole('button', { name: 'Carica il player di Spotify' }).first().click();
    await expect(page.locator('[data-sezione="ospiti"] iframe')).toHaveCount(7);
    expect(await altezza('[data-sezione="ospiti"] iframe')).toBe(152);
  });

  test('scorrendo la fila, ogni ospite si ferma sul margine della pagina e non sul bordo', async ({ page }) => {
    await page.goto('/');
    const fila = page.locator('[data-sezione="ospiti"] [data-ospite]').first().locator('..');
    await fila.scrollIntoViewIfNeeded();
    const margine = await page.locator('[data-sezione="ospiti"] h2').evaluate((el) => el.getBoundingClientRect().left);
    await fila.evaluate((el) => el.scrollBy({ left: 200, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const sinistre = await page.locator('[data-sezione="ospiti"] [data-ospite]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    expect(sinistre).toContain(Math.round(margine));
  });
});
