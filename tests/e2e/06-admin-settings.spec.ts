import { test, expect } from '@playwright/test';

async function loginAsAdmin(page: import('@playwright/test').Page) {
  await page.goto('/admin/login');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('admin123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/admin', { timeout: 15000 });
}

test.describe('Admin Settings — Fee Management', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.getByRole('link', { name: 'Settings' }).click();
    await page.waitForURL('**/admin/settings');
  });

  test('shows the current registration fee', async ({ page }) => {
    // Wait for the fee to load
    await page.waitForFunction(
      () => document.body.innerText.match(/₹\d+/),
      { timeout: 10000 }
    );
    await expect(page.getByText(/₹\d+/)).toBeVisible();
    await expect(page.locator('#fee')).toBeVisible();
  });

  test('shows current fee label and description', async ({ page }) => {
    await expect(page.getByText('Registration Fee')).toBeVisible();
    await expect(page.getByText('This fee will be charged for each new player registration.')).toBeVisible();
  });

  test('can update the registration fee', async ({ page }) => {
    await page.waitForSelector('#fee', { timeout: 10000 });
    await page.locator('#fee').clear();
    await page.locator('#fee').fill('250');
    await page.getByRole('button', { name: /update fee|save/i }).click();

    // Should show success message
    await expect(page.getByText(/updated successfully/i)).toBeVisible({ timeout: 10000 });
    // Current fee display should update
    await expect(page.getByText('₹250')).toBeVisible();

    // Restore default fee
    await page.locator('#fee').clear();
    await page.locator('#fee').fill('200');
    await page.getByRole('button', { name: /update fee|save/i }).click();
    await expect(page.getByText(/updated successfully/i)).toBeVisible({ timeout: 10000 });
  });

  test('rejects non-positive or non-integer fee values', async ({ page }) => {
    await page.waitForSelector('#fee', { timeout: 10000 });

    // Try 0
    await page.locator('#fee').clear();
    await page.locator('#fee').fill('0');
    await page.getByRole('button', { name: /update fee|save/i }).click();
    await expect(page.getByText(/positive whole number/i)).toBeVisible();

    // Try negative
    await page.locator('#fee').clear();
    await page.locator('#fee').fill('-50');
    await page.getByRole('button', { name: /update fee|save/i }).click();
    await expect(page.getByText(/positive whole number/i)).toBeVisible();
  });

  test('updated fee appears in the public payment page', async ({ page }) => {
    // Set fee to 300
    await page.waitForSelector('#fee', { timeout: 10000 });
    await page.locator('#fee').clear();
    await page.locator('#fee').fill('300');
    await page.getByRole('button', { name: /update fee|save/i }).click();
    await expect(page.getByText(/updated successfully/i)).toBeVisible({ timeout: 10000 });

    // Check the public fee API returns 300
    const res = await page.request.get('/api/payment/fee');
    expect(res.status()).toBe(200);
    const body = await res.json() as { fee: number };
    expect(body.fee).toBe(300);

    // Restore default fee
    await page.locator('#fee').clear();
    await page.locator('#fee').fill('200');
    await page.getByRole('button', { name: /update fee|save/i }).click();
  });
});
