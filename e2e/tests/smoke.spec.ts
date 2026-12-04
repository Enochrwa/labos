import { expect, test } from '@playwright/test';

test.describe('smoke', () => {
  test('home page loads in Kinyarwanda by default', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Murakaza neza');
    await expect(page.locator('html')).toHaveAttribute('lang', 'rw');
  });

  test('language can be switched and is remembered after reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('combobox').selectOption('en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome to LabOS');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Welcome to LabOS');
  });

  test('status page reflects a healthy API and database', async ({ page }) => {
    await page.goto('/status');
    await page.getByRole('combobox').selectOption('en');
    await expect(page.getByTestId('check-database')).toHaveText('Running');
  });

  test('exposes a valid web app manifest for installation', async ({ request }) => {
    const response = await request.get('/manifest.webmanifest');
    expect(response.ok()).toBe(true);
    const manifest = await response.json();
    expect(manifest.name).toBe('LabOS');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  });
});
