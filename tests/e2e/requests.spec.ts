import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';

async function fill(page: Page) {
  await page.getByLabel('Ваш email').fill('synthetic@example.com');
  await page.getByLabel('Ім’я дитини', { exact: true }).fill('Тестова героїня');
  await page.getByRole('checkbox').check();
}
const tinyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6zXsAAAAASUVORK5CYII=', 'base64');

test('form validation focuses invalid fields and makes no API call', async ({ page }) => {
  const calls: string[] = [];
  page.on('request', (request) => { if (request.url().includes('/api/requests')) calls.push(request.url()); });
  await page.goto('/');
  await page.getByRole('button', { name: 'Надіслати заявку' }).click();
  await expect(page.getByText('Вкажіть email.')).toBeVisible();
  await expect(page.getByLabel('Ваш email')).toBeFocused();
  expect(calls).toHaveLength(0);
});

test('photo remains local, submission contains only allowlisted text and resets on success', async ({ page }) => {
  const id = randomUUID();
  let payload: Record<string, unknown> | undefined;
  const outsideRequests: string[] = [];
  await page.route('**/api/requests', async (route) => {
    payload = route.request().postDataJSON();
    expect(await route.request().headerValue('idempotency-key')).toBeTruthy();
    await route.fulfill({ json: { requestId: id, notification: 'accepted' } });
  });
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:3100') && !request.url().startsWith('blob:')) outsideRequests.push(request.url());
  });
  await page.goto('/');
  await fill(page);
  await page.getByLabel('Фото для локального перегляду').setInputFiles({ name: 'private-child-photo.png', mimeType: 'image/png', buffer: tinyPng });
  await expect(page.getByAltText('Локальний перегляд вибраного фото')).toBeVisible();
  await page.getByRole('button', { name: 'Надіслати заявку' }).click();
  await expect(page.getByRole('status')).toContainText(id);
  expect(Object.keys(payload ?? {}).sort()).toEqual(['email', 'parentName', 'childName', 'childAge', 'bookLanguage', 'bookTheme', 'childInterests', 'privacyConsent', 'company'].sort());
  expect(JSON.stringify(payload)).not.toMatch(/private-child-photo|blob:|base64|image\/png/);
  expect(outsideRequests).toHaveLength(0);
  await expect(page.getByAltText('Локальний перегляд вибраного фото')).toHaveCount(0);
  await expect(page.getByLabel('Ваш email')).toHaveValue('');
});

test('replaces and revokes photo URLs, and can remove the photo', async ({ page }) => {
  await page.addInitScript(() => {
    const original = URL.revokeObjectURL;
    (window as unknown as { revoked: string[] }).revoked = [];
    URL.revokeObjectURL = (url) => { (window as unknown as { revoked: string[] }).revoked.push(url); original(url); };
  });
  await page.goto('/');
  const file = page.getByLabel('Фото для локального перегляду');
  await file.setInputFiles({ name: 'first.png', mimeType: 'image/png', buffer: tinyPng });
  await expect(page.getByAltText('Локальний перегляд вибраного фото')).toBeVisible();
  await file.setInputFiles({ name: 'second.png', mimeType: 'image/png', buffer: tinyPng });
  await expect(page.getByAltText('Локальний перегляд вибраного фото')).toBeVisible();
  await page.getByRole('button', { name: 'Прибрати фото' }).click();
  expect(await page.evaluate(() => (window as unknown as { revoked: string[] }).revoked.length)).toBe(2);
});

test('preserves operation key after an ambiguous failure and disables duplicate clicks', async ({ page }) => {
  const keys: (string | null)[] = [];
  let release: (() => void) | undefined;
  await page.route('**/api/requests', async (route) => {
    keys.push(await route.request().headerValue('idempotency-key'));
    if (keys.length === 1) { await route.abort(); return; }
    await new Promise<void>((resolve) => { release = resolve; });
    await route.fulfill({ json: { requestId: randomUUID(), notification: 'unknown' } });
  });
  await page.goto('/'); await fill(page);
  await page.getByRole('button', { name: 'Надіслати заявку' }).click();
  await expect(page.getByRole('status')).toContainText('Не вдалося підтвердити');
  await page.getByRole('button', { name: 'Надіслати заявку' }).click();
  await expect(page.getByRole('button', { name: 'Зберігаємо заявку' })).toBeDisabled();
  await expect.poll(() => keys.length).toBe(2);
  release?.();
  await expect(page.getByRole('status')).toContainText('Повторно надсилати її не потрібно');
  expect(keys[0]).toBe(keys[1]);
});

test('shows unavailable backend honestly and retains entered values', async ({ page }) => {
  await page.goto('/'); await fill(page);
  await page.getByRole('button', { name: 'Надіслати заявку' }).click();
  await expect(page.getByRole('status')).toContainText('Приймання заявок ще налаштовується');
  await expect(page.getByLabel('Ваш email')).toHaveValue('synthetic@example.com');
});

test('privacy URL redirects, Preview is noindex, and layout does not overflow', async ({ page }) => {
  const response = await page.goto('/privacy.html');
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole('heading', { name: 'Політика приватності', exact: true })).toBeVisible();
  expect(response?.headers()['x-robots-tag']).toContain('noindex');
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('temporary landing has the agreed sections and no unconfirmed prices', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Історія, у якій ваша дитина — головний герой');
  await expect(page.getByRole('heading', { name: 'Від знайомства до вашої історії' })).toBeVisible();
  await expect(page.locator('.steps-grid article')).toHaveCount(3);
  await expect(page.getByRole('figure')).toBeVisible();
  expect(await page.locator('main').innerText()).not.toMatch(/\$\d|USD|відгуків|клієнтів/);
  await page.getByRole('link', { name: 'Подати заявку' }).first().click();
  await expect(page).toHaveURL(/#request$/);
  await expect(page.getByLabel('Ваш email')).toBeInViewport();
});
