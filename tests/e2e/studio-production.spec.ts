import { test, expect } from '@playwright/test';

test('a preview-built artifact denies direct Studio access under runtime Production even with APP_ENV=preview', async ({ page, request }) => {
  const response = await request.get('/studio');
  expect(response.status()).toBe(404);
  expect(response.headers()['x-robots-tag']).toContain('noindex');
  const navigation = await page.goto('/studio');
  expect(navigation?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'З чого почнеться ваша історія?' })).toHaveCount(0);
  expect((await request.post('/api/requests', { data: {} })).status()).toBe(503);
});
