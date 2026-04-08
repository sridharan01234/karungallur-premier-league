import { Page } from '@playwright/test';
import path from 'path';

export const BASE_URL = 'http://localhost:3001';
export const PHOTO_PATH = path.join(__dirname, 'fixtures', 'test-photo.png');

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

export const VALID_REGISTRATION = {
  playerName: 'Test Player',
  playerAge: '22',
  aadhaarNumber: '123456789012',
  phoneNumber: '9876543210',
};

/** Log in to admin; navigates to /admin on success */
export async function adminLogin(page: Page) {
  await page.goto('/admin/login');
  await page.locator('#username').fill(ADMIN_CREDENTIALS.username);
  await page.locator('#password').fill(ADMIN_CREDENTIALS.password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/admin', { timeout: 15000 });
}
