import { test, expect } from '@playwright/test';

test('homepage loads', async ({ page }) => {
  await page.goto('/');
  // La page devrait rediriger vers /login
  await expect(page).toHaveURL(/.*login/);
});

