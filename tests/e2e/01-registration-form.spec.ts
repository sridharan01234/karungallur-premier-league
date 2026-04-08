import { test, expect } from '@playwright/test';
import path from 'path';

const PHOTO = path.join(__dirname, 'fixtures', 'test-photo.png');

test.describe('Registration Form — Public Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('loads and shows all form fields', async ({ page }) => {
    await expect(page.locator('#playerName')).toBeVisible();
    await expect(page.locator('#playerAge')).toBeVisible();
    await expect(page.locator('#aadhaarNumber')).toBeVisible();
    await expect(page.locator('#phoneNumber')).toBeVisible();
    await expect(page.locator('input[type="file"]')).toBeVisible();
    await expect(page.locator('select')).toBeVisible();
  });

  test('area dropdown is populated with seeded areas', async ({ page }) => {
    const select = page.locator('select');
    await expect(select).toBeVisible();
    // Wait for areas to load
    await page.waitForFunction(() => {
      const s = document.querySelector('select');
      return s && s.options.length > 1;
    }, { timeout: 10000 });
    const optionTexts = await select.locator('option').allTextContents();
    const areaOptions = optionTexts.filter(t => t.trim() !== '-- Select Area --' && t.trim() !== 'Loading areas…');
    expect(areaOptions.some(t => t.includes('Karungallur'))).toBeTruthy();
    expect(areaOptions.some(t => t.includes('Kolathur'))).toBeTruthy();
    expect(areaOptions.some(t => t.includes('Mettur'))).toBeTruthy();
  });

  test('shows validation errors when submitting empty form', async ({ page }) => {
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Player name is required')).toBeVisible();
    await expect(page.getByText('Player age is required')).toBeVisible();
    await expect(page.getByText('Aadhaar number is required')).toBeVisible();
    await expect(page.getByText('Phone number is required')).toBeVisible();
    await expect(page.getByText('Player photo is required')).toBeVisible();
    await expect(page.getByText('Please select an area')).toBeVisible();
  });

  test('validates Aadhaar must be exactly 12 digits', async ({ page }) => {
    await page.locator('#aadhaarNumber').fill('12345');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Aadhaar number must be exactly 12 digits')).toBeVisible();
  });

  test('validates phone must be a 10-digit Indian mobile number', async ({ page }) => {
    await page.locator('#phoneNumber').fill('12345');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/valid 10-digit Indian mobile/i)).toBeVisible();
  });

  test('validates phone starting with 5 is rejected', async ({ page }) => {
    await page.locator('#phoneNumber').fill('5123456789');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/valid 10-digit Indian mobile/i)).toBeVisible();
  });

  test('validates age must be between 1 and 120', async ({ page }) => {
    await page.locator('#playerAge').fill('0');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/integer between 1 and 120/i)).toBeVisible();

    await page.locator('#playerAge').fill('121');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/integer between 1 and 120/i)).toBeVisible();
  });

  test('rejects photo larger than 100KB client-side', async ({ page }) => {
    // Build a >100KB PNG-header blob via JavaScript in the browser
    await page.evaluate(() => {
      const bigData = new Uint8Array(110 * 1024).fill(0x41);
      const file = new File([bigData], 'big.png', { type: 'image/png' });
      const dt = new DataTransfer();
      dt.items.add(file);
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;
      Object.defineProperty(input, 'files', { value: dt.files });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Photo must be under 100 KB')).toBeVisible();
  });

  test('accepts valid photo and clears photo error', async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles(PHOTO);
    await expect(page.getByText('Photo must be under 100 KB')).not.toBeVisible();
  });
});
