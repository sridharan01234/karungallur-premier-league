import { test, expect } from '@playwright/test';

async function loginAsAdmin(page: import('@playwright/test').Page) {
  await page.goto('/admin/login');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('admin123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/admin', { timeout: 15000 });
}

test.describe('Admin Dashboard — Registrations', () => {
  test('shows the registrations table after login', async ({ page }) => {
    await loginAsAdmin(page);
    // Main heading
    await expect(page.getByRole('heading', { name: 'Registrations' })).toBeVisible();
    // Nav links present
    await expect(page.getByRole('link', { name: 'Registrations' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Areas' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible();
  });

  test('nav shows admin username', async ({ page }) => {
    await loginAsAdmin(page);
    // The nav should show the logged-in username
    await expect(page.getByText('admin', { exact: true })).toBeVisible();
  });

  test('registrations table has correct column headers', async ({ page }) => {
    await loginAsAdmin(page);
    // Wait for the table to load
    await page.waitForSelector('table', { timeout: 15000 });
    const headers = await page.locator('thead th').allTextContents();
    const headerText = headers.join(' ').toLowerCase();
    expect(headerText).toContain('name');
    expect(headerText).toContain('phone');
    expect(headerText).toContain('status');
  });

  test('sign out button is present and work', async ({ page }) => {
    await loginAsAdmin(page);
    const signOutBtn = page.getByRole('button', { name: /sign out/i });
    await expect(signOutBtn).toBeVisible();
    await signOutBtn.click();
    // After sign out should redirect to login or home
    await page.waitForURL(/\/(admin\/login)?$/, { timeout: 10000 });
  });
});
