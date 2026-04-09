/**
 * Live tests against https://www.sridharan.info/kpl-registration
 * Run with: npx playwright test live-kpl.spec.ts --config playwright.live.config.ts
 */
import { test, expect } from '@playwright/test';
import path from 'path';

const PHOTO = path.join(__dirname, 'fixtures', 'test-photo.png');

// ── Public: Registration form ──────────────────────────────────────────────
test.describe('KPL Registration — Public Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/kpl-registration');
  });

  test('page loads and shows all form fields', async ({ page }) => {
    // title is the portfolio title — just verify the form is present
    await expect(page.locator('#playerName')).toBeVisible();
    await expect(page.locator('#playerAge')).toBeVisible();
    await expect(page.locator('#aadhaarNumber')).toBeVisible();
    await expect(page.locator('#phoneNumber')).toBeVisible();
    await expect(page.locator('input[type="file"]')).toBeVisible();
    await expect(page.locator('select')).toBeVisible();
  });

  test('area dropdown is populated from DB', async ({ page }) => {
    const select = page.locator('select');
    await page.waitForFunction(
      () => {
        const s = document.querySelector('select');
        return s && s.options.length > 1;
      },
      { timeout: 15000 },
    );
    const texts = await select.locator('option').allTextContents();
    const realAreas = texts.filter(
      t => !t.includes('Select') && !t.includes('Loading'),
    );
    expect(realAreas.length).toBeGreaterThan(0);
  });

  test('shows validation errors on empty submit', async ({ page }) => {
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Player name is required')).toBeVisible();
    await expect(page.getByText('Aadhaar number is required')).toBeVisible();
    await expect(page.getByText('Phone number is required')).toBeVisible();
  });

  test('validates Aadhaar must be 12 digits', async ({ page }) => {
    await page.locator('#aadhaarNumber').fill('12345');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Aadhaar number must be exactly 12 digits')).toBeVisible();
  });

  test('validates phone must be 10-digit Indian mobile', async ({ page }) => {
    await page.locator('#phoneNumber').fill('12345');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/valid 10-digit Indian mobile/i)).toBeVisible();
  });
});

// ── API: Public endpoints ──────────────────────────────────────────────────
test.describe('KPL API — Public', () => {
  test('GET /api/kpl-registration/areas returns array', async ({ request }) => {
    const res = await request.get('/api/kpl-registration/areas');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
  });

  test('GET /api/kpl-registration/payment/fee returns fee object', async ({ request }) => {
    const res = await request.get('/api/kpl-registration/payment/fee');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.fee).toBe('number');
  });

  test('POST /api/kpl-registration/register rejects short Aadhaar', async ({ request }) => {
    const res = await request.post('/api/kpl-registration/register', {
      data: {
        playerName: 'Test',
        playerAge: 20,
        aadhaarNumber: '12345',
        phoneNumber: '9876543210',
        photoData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        area: '000000000000000000000000',
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/Aadhaar/i);
  });

  test('POST /api/kpl-registration/register rejects SVG photo', async ({ request }) => {
    const res = await request.post('/api/kpl-registration/register', {
      data: {
        playerName: 'Test',
        playerAge: 20,
        aadhaarNumber: '123456789012',
        phoneNumber: '9876543210',
        photoData: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        area: '000000000000000000000000',
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/JPEG|PNG|GIF|WebP/i);
  });
});

// ── Admin auth: guard checks ───────────────────────────────────────────────
test.describe('KPL Admin — Auth Guards', () => {
  test('unauthenticated /kpl-registration/admin redirects to login', async ({ page }) => {
    await page.goto('/kpl-registration/admin');
    await expect(page).toHaveURL(/\/kpl-registration\/admin\/login/);
  });

  test('unauthenticated /kpl-registration/admin/areas redirects to login', async ({ page }) => {
    await page.goto('/kpl-registration/admin/areas');
    await expect(page).toHaveURL(/\/kpl-registration\/admin\/login/);
  });

  test('unauthenticated /kpl-registration/admin/settings redirects to login', async ({ page }) => {
    await page.goto('/kpl-registration/admin/settings');
    await expect(page).toHaveURL(/\/kpl-registration\/admin\/login/);
  });

  test('API /api/kpl-registration/admin/registrations returns 401 unauthenticated', async ({ request }) => {
    const res = await request.get('/api/kpl-registration/admin/registrations');
    expect(res.status()).toBe(401);
  });

  test('API /api/kpl-registration/admin/areas returns 401 unauthenticated', async ({ request }) => {
    const res = await request.get('/api/kpl-registration/admin/areas');
    expect(res.status()).toBe(401);
  });

  test('API /api/kpl-registration/admin/settings returns 401 unauthenticated', async ({ request }) => {
    const res = await request.get('/api/kpl-registration/admin/settings');
    expect(res.status()).toBe(401);
  });

  test('login page renders username and password fields', async ({ page }) => {
    await page.goto('/kpl-registration/admin/login');
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('wrong credentials show error', async ({ page }) => {
    await page.goto('/kpl-registration/admin/login');
    await page.locator('#username').fill('wronguser');
    await page.locator('#password').fill('wrongpass');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/Invalid credentials/i)).toBeVisible({ timeout: 15000 });
  });

  test('correct credentials redirect to /kpl-registration/admin', async ({ page }) => {
    await page.goto('/kpl-registration/admin/login');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/kpl-registration\/admin$/, { timeout: 20000 });
    await expect(page).toHaveURL(/\/kpl-registration\/admin$/);
  });
});

// ── Admin dashboard (authenticated) ───────────────────────────────────────
test.describe('KPL Admin — Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/kpl-registration/admin/login');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/kpl-registration\/admin$/, { timeout: 20000 });
  });

  test('shows registrations table', async ({ page }) => {
    await expect(page.getByRole('table')).toBeVisible({ timeout: 10000 });
  });

  test('nav links are present', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Areas/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Settings/i })).toBeVisible();
  });
});

// ── Admin areas page (authenticated) ──────────────────────────────────────
test.describe('KPL Admin — Areas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/kpl-registration/admin/login');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/kpl-registration\/admin$/, { timeout: 20000 });
    await page.goto('/kpl-registration/admin/areas');
  });

  test('shows areas list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Manage Areas' })).toBeVisible({ timeout: 10000 });
  });
});

// ── Admin settings page (authenticated) ───────────────────────────────────
test.describe('KPL Admin — Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/kpl-registration/admin/login');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/kpl-registration\/admin$/, { timeout: 20000 });
    await page.goto('/kpl-registration/admin/settings');
  });

  test('shows registration fee setting', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Registration Fee' })).toBeVisible({ timeout: 10000 });
  });
});
