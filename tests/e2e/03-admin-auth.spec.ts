import { test, expect } from '@playwright/test';

test.describe('Admin Authentication', () => {
  test('unauthenticated user visiting /admin is redirected to /admin/login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('unauthenticated user visiting /admin/areas is redirected to login', async ({ page }) => {
    await page.goto('/admin/areas');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('unauthenticated user visiting /admin/settings is redirected to login', async ({ page }) => {
    await page.goto('/admin/settings');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('/api/admin/registrations returns 401 without authentication', async ({ page }) => {
    const res = await page.request.get('/api/admin/registrations');
    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.error).toBe('Unauthorized');
  });

  test('/api/admin/areas returns 401 without authentication', async ({ page }) => {
    const res = await page.request.get('/api/admin/areas');
    expect(res.status()).toBe(401);
  });

  test('/api/admin/settings returns 401 without authentication', async ({ page }) => {
    const res = await page.request.get('/api/admin/settings');
    expect(res.status()).toBe(401);
  });

  test('login page renders username and password fields', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('wrong credentials shows error message', async ({ page }) => {
    await page.goto('/admin/login');
    await page.locator('#username').fill('wronguser');
    await page.locator('#password').fill('wrongpass');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/Invalid credentials/i)).toBeVisible({ timeout: 10000 });
  });

  test('correct credentials logs in and redirects to /admin', async ({ page }) => {
    await page.goto('/admin/login');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL('**/admin', { timeout: 15000 });
    await expect(page).toHaveURL(/\/admin$/);
  });
});
