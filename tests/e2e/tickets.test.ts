import { test, expect } from '@playwright/test';

const MOCK_API = 'http://localhost:3333';

test.describe.configure({ mode: 'serial' });

test.describe('Ticket Promotion States', () => {
  test.beforeAll(async ({ request }) => {
    // Warm up the server to avoid CONNECTION_REFUSED
    let retries = 5;
    while (retries > 0) {
      try {
        await request.get('http://localhost:4321/');
        break;
      } catch {
        retries--;
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  });

  test('should show historical play fallback when ticket mode is inaktiv', async ({
    page,
    request,
  }) => {
    // Set mode via mock API
    await request.get(`${MOCK_API}/__set_mode?mode=inaktiv`);

    await page.goto('/', { waitUntil: 'networkidle' });

    // Hero shows the default welcome text
    const hero = page.locator('.hero');
    await expect(hero.locator('h1')).toContainText('Willkommen bei der');
    await expect(hero.locator('h1')).toContainText('Theatergruppe Kleinraming');
    await expect(hero.locator('.hero-subtitle')).toContainText(
      'Leidenschaft für die Bühne',
    );

    // Check if the highlight tile shows the historical play from mock-api.ts
    const highlightTile = page.locator('.tile-next-play');
    await expect(highlightTile).toBeVisible();
    await expect(
      highlightTile.getByRole('heading', { level: 2 }),
    ).toContainText('Ein tolles altes Stück');
    await expect(highlightTile.locator('.play-status')).toContainText(
      'Rückblick',
    );

    // In 'inaktiv' mode, the Tickets page should redirect to home
    await page.goto('/tickets');
    await expect(page).toHaveURL('/');
  });

  test('should show preview content when ticket mode is vorab_reservierung', async ({
    page,
    request,
  }) => {
    await request.get(`${MOCK_API}/__set_mode?mode=vorab_reservierung`);

    await page.goto('/', { waitUntil: 'networkidle' });

    // Hero promotes the upcoming play
    const hero = page.locator('.hero');
    await expect(hero.locator('h1')).toContainText('Unser neues Stück');
    await expect(hero.locator('h1')).toContainText(
      'VORSCHAU: Sommernachtstraum',
    );
    // Pre-booking phase: subtitle comes from vorab_untertitel
    await expect(hero.locator('.hero-subtitle')).toHaveText(
      'Premiere im Frühling 2027',
    );
    await expect(
      hero.getByRole('link', { name: 'Infos zum Stück' }),
    ).toBeVisible();
    await expect(hero).not.toContainText('Tickets reservieren');

    const highlightTile = page.locator('.tile-next-play');
    await expect(highlightTile).toBeVisible();
    await expect(
      highlightTile.getByRole('heading', { level: 2 }),
    ).toContainText('VORSCHAU: Sommernachtstraum');
    await expect(highlightTile.locator('.play-status')).toContainText(
      'Saison-Vorschau',
    );
    await expect(highlightTile).toContainText('Infos zum Stück');
    await expect(highlightTile).not.toContainText('Tickets reservieren');

    // Navigate to tickets page
    await page.goto('/tickets', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/tickets/);
    // Use a more specific selector for the title in tickets page
    await expect(page.locator('.flyer-title')).toContainText(
      'VORSCHAU: Sommernachtstraum',
    );
  });

  test('should show booking UI when ticket mode is ticket_promotion', async ({
    page,
    request,
  }) => {
    await request.get(`${MOCK_API}/__set_mode?mode=ticket_promotion`);

    await page.goto('/', { waitUntil: 'networkidle' });

    // Hero promotes the current play
    const hero = page.locator('.hero');
    await expect(hero.locator('h1')).toContainText('Unser neues Stück');
    await expect(hero.locator('h1')).toContainText('Hamlet');
    await expect(hero.locator('h1')).not.toContainText('Willkommen');
    // Full promotion: subtitle comes from untertitel
    await expect(hero.locator('.hero-subtitle')).toHaveText(
      'Jetzt Karten für Hamlet sichern',
    );
    await expect(
      hero.getByRole('link', { name: 'Tickets reservieren' }),
    ).toBeVisible();

    const highlightTile = page.locator('.tile-next-play');
    await expect(highlightTile).toBeVisible();
    await expect(
      highlightTile.getByRole('heading', { level: 2 }),
    ).toContainText('Hamlet');
    await expect(highlightTile.locator('.play-status')).toContainText(
      'Nächste Premiere',
    );

    await page.goto('/tickets', { waitUntil: 'networkidle' });
    await expect(page.locator('.flyer-title')).toContainText('Hamlet');
    await expect(page.locator('text=Online reservieren').first()).toBeVisible();
    await expect(
      page.locator('a[href="https://ticketlotse.test"]'),
    ).toBeVisible();
  });

  test('should fall back to default hero subtitle when vorab_untertitel is empty', async ({
    page,
    request,
  }) => {
    await request.get(
      `${MOCK_API}/__set_mode?mode=vorab_reservierung_ohne_untertitel`,
    );

    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('.hero .hero-subtitle')).toHaveText(
      'Bald geht’s los – hier findest du alle Infos',
    );
  });

  test('should fall back to default hero subtitle when untertitel is empty', async ({
    page,
    request,
  }) => {
    await request.get(
      `${MOCK_API}/__set_mode?mode=ticket_promotion_inactive_link`,
    );

    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('.hero .hero-subtitle')).toHaveText(
      'Sichere dir jetzt deine Tickets',
    );
  });

  test('should show disabled reservation button when tickets_online_reservieren_status is deaktiviert', async ({
    page,
    request,
  }) => {
    await request.get(
      `${MOCK_API}/__set_mode?mode=ticket_promotion_inactive_link`,
    );

    await page.goto('/tickets', { waitUntil: 'networkidle' });

    // Based on src/pages/tickets.astro, shows "Online reservieren (bald verfügbar)"
    await expect(
      page.locator('text=Online reservieren (bald verfügbar)'),
    ).toBeVisible();
    // It should not be a functional link to ticketlotse
    await expect(
      page.locator('a[href="https://ticketlotse.test"]'),
    ).not.toBeVisible();
  });

  test('should show disabled reservation button when ticketlotse_link is missing', async ({
    page,
    request,
  }) => {
    await request.get(
      `${MOCK_API}/__set_mode?mode=ticket_promotion_missing_link`,
    );

    await page.goto('/tickets', { waitUntil: 'networkidle' });

    // Based on src/pages/tickets.astro, if ticketlotse_link is null,
    // it falls back to the disabled block.
    await expect(
      page
        .locator('.flyer-sidebar')
        .locator('text=Online reservieren (bald verfügbar)'),
    ).toBeVisible();
    await expect(
      page.locator('.flyer-sidebar').locator('a.btn'),
    ).not.toBeVisible();
  });

  test('should completely hide reservation button when tickets_online_reservieren_status is ausgeblendet', async ({
    page,
    request,
  }) => {
    await request.get(
      `${MOCK_API}/__set_mode?mode=ticket_promotion_hidden_link`,
    );

    await page.goto('/tickets', { waitUntil: 'networkidle' });

    // The reservation button should not exist at all in the DOM
    await expect(
      page.locator('.flyer-sidebar').locator('text=Online reservieren (bald)'),
    ).not.toBeVisible();
    await expect(
      page.locator('.flyer-sidebar').locator('text=Online reservieren'),
    ).not.toBeVisible();
    await expect(
      page.locator('.flyer-sidebar').locator('a.btn'),
    ).not.toBeVisible();
  });
});
