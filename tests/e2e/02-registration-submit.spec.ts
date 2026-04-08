import { test, expect } from '@playwright/test';
import path from 'path';

const PHOTO = path.join(__dirname, 'fixtures', 'test-photo.png');

async function fillValidForm(page: import('@playwright/test').Page, uniqueSuffix: string) {
  // Wait for areas to load
  await page.waitForFunction(() => {
    const s = document.querySelector('select');
    return s && s.options.length > 1;
  }, { timeout: 10000 });

  await page.locator('#playerName').fill(`Test Player ${uniqueSuffix}`);
  await page.locator('#playerAge').fill('25');

  // Use a unique 12-digit number per test run to avoid conflicts
  const aadhaar = `9${uniqueSuffix.padStart(11, '0')}`.slice(0, 12);
  await page.locator('#aadhaarNumber').fill(aadhaar);
  await page.locator('#phoneNumber').fill('9876543210');
  await page.locator('input[type="file"]').setInputFiles(PHOTO);

  // Select first real area (not the placeholder)
  const select = page.locator('select');
  const options = await select.locator('option').all();
  for (const opt of options) {
    const val = await opt.getAttribute('value');
    if (val && val.length > 0) {
      await select.selectOption(val);
      break;
    }
  }
}

test.describe('Registration Submit Flow', () => {
  test('successful form submission redirects to /payment?id=', async ({ page }) => {
    await page.goto('/');
    const suffix = Date.now().toString().slice(-8);
    await fillValidForm(page, suffix);

    await page.locator('button[type="submit"]').click();

    // Should redirect to payment page with ID param
    await page.waitForURL(/\/payment\?id=/, { timeout: 20000 });
    expect(page.url()).toMatch(/\/payment\?id=[a-f0-9]+/);
  });

  test('payment page shows registration summary from sessionStorage', async ({ page }) => {
    await page.goto('/');
    const suffix = (Date.now() + 1).toString().slice(-8);
    await fillValidForm(page, suffix);

    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/payment\?id=/, { timeout: 20000 });

    // Payment page should show player name and amount
    await expect(page.getByText(`Test Player ${suffix}`, { exact: false })).toBeVisible();
    // Should show the fee
    await expect(page.getByText(/₹/)).toBeVisible();
  });

  test('invalid Aadhaar is rejected by the server (extra server-side check)', async ({ page }) => {
    await page.goto('/');
    // Manually send bad data via API and expect 400
    const res = await page.request.post('/api/register', {
      data: {
        playerName: 'Test',
        playerAge: 20,
        aadhaarNumber: '12345',       // invalid
        phoneNumber: '9876543210',
        photoData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        area: '000000000000000000000000',
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/Aadhaar/i);
  });

  test('oversized photo is rejected by the server', async ({ page }) => {
    // Create a base64 string > 100KB decoded
    const bigBase64 = Buffer.alloc(110 * 1024, 0x41).toString('base64');
    const res = await page.request.post('/api/register', {
      data: {
        playerName: 'Test',
        playerAge: 20,
        aadhaarNumber: '123456789012',
        phoneNumber: '9876543210',
        photoData: `data:image/png;base64,${bigBase64}`,
        area: '000000000000000000000000',
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/photo/i);
  });

  test('SVG photo MIME type is rejected by the server', async ({ page }) => {
    const res = await page.request.post('/api/register', {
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

  test('non-Indian phone is rejected by the server', async ({ page }) => {
    const res = await page.request.post('/api/register', {
      data: {
        playerName: 'Test',
        playerAge: 20,
        aadhaarNumber: '123456789012',
        phoneNumber: '1234567890',  // starts with 1, not 6-9
        photoData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        area: '000000000000000000000000',
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/phone/i);
  });
});
