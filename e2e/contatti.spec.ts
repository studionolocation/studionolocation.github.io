import { expect, test, type Page } from '@playwright/test';

async function intercettaGoogle(page: Page) {
  const chiamate: string[] = [];
  await page.route(/https:\/\/(maps\.google\.com|www\.google\.com)\//, (r) => {
    chiamate.push(r.request().url());
    return r.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' });
  });
  return chiamate;
}

test.describe('contatti e piè di pagina', () => {
  test('email, Instagram e WhatsApp', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('[data-sezione="contatti"]');
    await expect(s.getByRole('link', { name: 'studionolocation@gmail.com' })).toHaveAttribute('href', 'mailto:studionolocation@gmail.com');
    const ig = s.getByRole('link', { name: /@nolocation\.studio/ });
    await expect(ig).toHaveAttribute('href', 'https://www.instagram.com/nolocation.studio/');
    await expect(ig).toHaveAttribute('target', '_blank');
    await expect(s.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/390000000000');
  });

  test('nessuna richiesta a Google prima del clic; dopo il clic la mappa si carica e resta', async ({ page }) => {
    const chiamate = await intercettaGoogle(page);
    await page.goto('/');
    await page.locator('[data-mappa]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(chiamate).toEqual([]);
    await page.getByRole('button', { name: 'Mostra la mappa' }).click();
    await expect(page.locator('[data-mappa] iframe')).toHaveAttribute('src', /maps\.google\.com\/maps\?q=Via\+Luigi\+Cislaghi/);
    await page.reload();
    await expect(page.locator('[data-mappa] iframe')).toHaveCount(1);
  });

  test('“Apri in Google Maps” apre la ricerca in una nuova scheda', async ({ page }) => {
    await page.goto('/');
    const apri = page.getByRole('link', { name: 'Apri in Google Maps ↗' });
    await expect(apri).toHaveAttribute('href', 'https://www.google.com/maps/search/?api=1&query=Via+Luigi+Cislaghi+26,+Milano');
    await expect(apri).toHaveAttribute('target', '_blank');
  });

  test('piè di pagina: anno, privacy, appuntamento; niente "Area studio"', async ({ page }) => {
    await page.goto('/');
    const piede = page.locator('[data-sezione="piede"]');
    await expect(piede).toContainText(`© ${new Date().getFullYear()} Nolocation, Milano`);
    await expect(piede.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/');
    await expect(piede).toContainText('Studio su appuntamento');
    await expect(piede).not.toContainText('Area studio');
  });
});

test.describe('pagine privacy', () => {
  test('/privacy/ in italiano con la bozza segnalata e non indicizzata', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Informativa privacy');
    await expect(page.locator('[data-bozza]')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('il cambio lingua porta a /en/privacy/, e le ancore del menu tornano alla home', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.locator('header[data-sezione="testata"] a[href="/#prenota"]')).toHaveCount(1);
    await page.getByRole('link', { name: 'EN', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/privacy\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy');
    await expect(page).toHaveTitle(/Privacy policy/);
    await expect(page.locator('header[data-sezione="testata"] a[href="/en/#prenota"]')).toHaveCount(1);
  });

  test('/en/privacy/ nasce in inglese', async ({ page }) => {
    await page.goto('/en/privacy/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy policy');
  });

  // Revisione (GDPR art. 7.3): revocare il consenso agli embed dev'essere facile quanto darlo.
  test('dalla privacy si revoca il consenso a Spotify e tornano le anteprime', async ({ page }) => {
    await page.route('**/open.spotify.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' }));
    await page.goto('/');
    await page.getByRole('button', { name: 'Carica il player di Spotify' }).first().click();
    await expect(page.locator('[data-sezione="ospiti"] iframe')).toHaveCount(7);
    await page.goto('/privacy/');
    const stato = page.locator('[data-consenso="spotify"] [data-stato]');
    await expect(stato).toHaveText('attivo');
    await expect(page.locator('[data-consenso="google"] [data-stato]')).toHaveText('non attivo');
    await page.getByRole('button', { name: 'Disattiva: Player di Spotify' }).click();
    await expect(stato).toHaveText('non attivo');
    await expect(page.getByRole('button', { name: 'Disattiva: Player di Spotify' })).toBeDisabled();
    await page.goto('/');
    await expect(page.locator('[data-anteprima-spotify]')).toHaveCount(7);
    await expect(page.locator('[data-sezione="ospiti"] iframe')).toHaveCount(0);
  });
});
