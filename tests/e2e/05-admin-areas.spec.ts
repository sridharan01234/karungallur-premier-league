import { test, expect } from '@playwright/test';

async function loginAsAdmin(page: import('@playwright/test').Page) {
  await page.goto('/admin/login');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('admin123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/admin', { timeout: 15000 });
}

test.describe('Admin Areas Management', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.getByRole('link', { name: 'Areas' }).click();
    await page.waitForURL('**/admin/areas');
  });

  test('shows the Areas page with existing seeded areas', async ({ page }) => {
    await expect(page.getByText('Add New Area')).toBeVisible();
    // Wait for areas list to load
    await page.waitForFunction(() => document.body.innerText.includes('Karungallur'), { timeout: 10000 });
    await expect(page.getByText('Karungallur')).toBeVisible();
    await expect(page.getByText('Kolathur')).toBeVisible();
    await expect(page.getByText('Mettur')).toBeVisible();
  });

  test('can add a new area', async ({ page }) => {
    const newAreaName = `TestArea_${Date.now()}`;
    await page.waitForSelector('input[placeholder="Enter area name"]', { timeout: 10000 });
    await page.locator('input[placeholder="Enter area name"]').fill(newAreaName);
    await page.getByRole('button', { name: 'Add' }).click();

    // New area should appear in the list
    await expect(page.getByText(newAreaName)).toBeVisible({ timeout: 10000 });
  });

  test('new area immediately appears in public registration dropdown', async ({ page }) => {
    const newAreaName = `DropdownArea_${Date.now()}`;
    await page.waitForSelector('input[placeholder="Enter area name"]', { timeout: 10000 });
    await page.locator('input[placeholder="Enter area name"]').fill(newAreaName);
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByText(newAreaName)).toBeVisible({ timeout: 10000 });

    // Now go to the public registration page and check the dropdown
    await page.goto('/');
    await page.waitForFunction(() => {
      const s = document.querySelector('select');
      return s && s.options.length > 3; // more than the original 3 seeded areas
    }, { timeout: 10000 });

    const options = await page.locator('select option').allTextContents();
    expect(options.some(t => t.includes(newAreaName))).toBeTruthy();
  });

  test('can edit an area name', async ({ page }) => {
    const editedName = `EditedArea_${Date.now()}`;

    // Wait for areas to load
    await page.waitForFunction(() => document.body.innerText.includes('Karungallur'), { timeout: 10000 });

    // Click Edit on the first Edit button
    const editBtns = page.getByRole('button', { name: 'Edit' });
    await editBtns.first().click();

    // Clear the inline edit input and type new name
    const editInput = page.locator('input[type="text"]').last();
    await editInput.clear();
    await editInput.fill(editedName);
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText(editedName)).toBeVisible({ timeout: 10000 });
  });

  test('can delete an area with confirmation', async ({ page }) => {
    // First add a disposable area to delete
    const toDelete = `DeleteMe_${Date.now()}`;
    await page.waitForSelector('input[placeholder="Enter area name"]', { timeout: 10000 });
    await page.locator('input[placeholder="Enter area name"]').fill(toDelete);
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByText(toDelete)).toBeVisible({ timeout: 10000 });

    // Click Delete on that row - find the row and click Delete
    const row = page.locator('li').filter({ hasText: toDelete });
    await row.getByRole('button', { name: 'Delete' }).click();

    // Confirmation step
    await page.getByRole('button', { name: 'Confirm Delete' }).click();

    // Area should be gone
    await expect(page.getByText(toDelete)).not.toBeVisible({ timeout: 10000 });
  });

  test('shows error when adding duplicate area name', async ({ page }) => {
    // Try to add "Karungallur" again - it already exists
    await page.waitForFunction(() => document.body.innerText.includes('Karungallur'), { timeout: 10000 });
    await page.waitForSelector('input[placeholder="Enter area name"]', { timeout: 10000 });
    await page.locator('input[placeholder="Enter area name"]').fill('Karungallur');
    await page.getByRole('button', { name: 'Add' }).click();

    // Should show an error (duplicate)
    await expect(page.getByText(/already exists|duplicate|error/i)).toBeVisible({ timeout: 8000 });
  });
});
