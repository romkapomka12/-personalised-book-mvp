import { test, expect, type Page } from '@playwright/test';

const key = 'yis:studio:draft:v1';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jE1cAAAAASUVORK5CYII=', 'base64');
async function heroes(page: Page, count = 1) {
  await page.getByRole('button', { name: 'Обрати героїв', exact: true }).click();
  if (count > 1) await page.getByRole('button', { name: String(count), exact: true }).click();
  for (let i = 0; i < count; i++) await page.getByLabel('Ім’я дитини', { exact: true }).nth(i).fill(['Яся', 'Лев', 'Марія-Анна'][i]);
}
async function ready(page: Page) {
  await page.goto('/studio');
  await expect(page.getByRole('heading', { name: 'З чого почнеться ваша історія?' })).toBeVisible();
}

test('template Wizard preserves steps, stable IDs and a complete text-only draft; metadata updates reuse the plan', async ({ page }) => {
  const outbound: string[] = [];
  page.on('request', (request) => { if (/^https?:/.test(request.url())) outbound.push(`${request.url()} ${request.postData() ?? ''}`); });
  await ready(page); await heroes(page, 3);
  await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByRole('button', { name: /Таємниця ферми/ }).click();
  await page.getByLabel('Власна назва книги', { exact: true }).fill('Сад нашої родини');
  await page.getByLabel('Побажання', { exact: true }).fill('Разом до нових відкриттів');
  await page.getByLabel('Рік або дата', { exact: true }).fill('2026');
  await page.getByRole('button', { name: 'Назад', exact: true }).click();
  await expect(page.getByLabel('Ім’я дитини', { exact: true }).nth(2)).toHaveValue('Марія-Анна');
  await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await expect(page.getByLabel('Власна назва книги', { exact: true })).toHaveValue('Сад нашої родини');
  await page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true }).check();
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Чернетку книги складено' })).toBeVisible();
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).step, key)).toBe(3);
  const first = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
  expect(first.book.plan.scenes).toHaveLength(11); expect(first.book.pages).toHaveLength(24);
  await page.getByRole('button', { name: 'До налаштувань' }).click();
  await page.getByLabel('Власна назва книги', { exact: true }).fill('Інша назва');
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Чернетку книги складено' })).toBeVisible();
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).book.revision, key)).toBe(2);
  const second = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
  expect(second.book.id).toBe(first.book.id); expect(second.book.plan).toEqual(first.book.plan);
  expect(second.brief.heroes.map((h: { id: string }) => h.id)).toEqual(first.brief.heroes.map((h: { id: string }) => h.id));
  expect(outbound.join(' ')).not.toMatch(/Марія-Анна|Сад нашої родини|Інша назва|blob:|data:image/);
  await page.reload(); page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Відновити чернетку', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Чернетку книги складено' })).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept()); await page.getByRole('button', { name: 'Видалити чернетку', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'З чого почнеться ваша історія?' })).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
});

test('creative mode validates inputs and date, cancels safely, then composes a labeled Mock', async ({ page }) => {
  await ready(page); await page.getByRole('button', { name: /Творча студія/ }).click(); await heroes(page, 2);
  await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByLabel('Ваш задум', { exact: true })).toBeFocused();
  await page.getByLabel('Ваш задум', { exact: true }).fill('Лист для вітру');
  await page.getByLabel('Місце пригоди', { exact: true }).fill('Тихий сад');
  await page.getByLabel('Рік або дата', { exact: true }).fill('2026-02-30');
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByLabel('Рік або дата', { exact: true })).toBeFocused();
  await page.getByLabel('Рік або дата', { exact: true }).fill('2024-02-29');
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await page.getByRole('button', { name: 'Скасувати', exact: true }).click();
  await expect(page.getByText('Композицію скасовано. Попередня книга збережена', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Чернетку книги складено' })).toBeVisible();
  await expect(page.getByText('Тестовий творчий каркас · без ШІ', { exact: true })).toBeVisible();
});

test('photos/approvals stay volatile, reset on replacement/style/removal and do not enter storage or network', async ({ page }) => {
  await page.addInitScript(() => {
    const original = URL.revokeObjectURL;
    (window as unknown as { revoked: string[] }).revoked = [];
    URL.revokeObjectURL = (url) => { (window as unknown as { revoked: string[] }).revoked.push(url); original.call(URL, url); };
  });
  const bodies: string[] = []; page.on('request', (request) => { if (/^https?:/.test(request.url())) bodies.push(request.url() + (request.postData() ?? '')); });
  await ready(page); await heroes(page);
  await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByRole('button', { name: 'Назад', exact: true }).click();
  await page.getByLabel('Фото до 10 МБ', { exact: true }).setInputFiles({ name: 'synthetic-private-child.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('img', { name: 'Локальний портрет' })).toBeVisible();
  await page.getByLabel('Демо-приклад підходить для перегляду', { exact: true }).check();
  await page.getByRole('button', { name: /Лісові відтінки/ }).click();
  await expect(page.getByLabel('Демо-приклад підходить для перегляду', { exact: true })).not.toBeChecked();
  await page.getByLabel('Демо-приклад підходить для перегляду', { exact: true }).check();
  await page.getByLabel('Фото до 10 МБ', { exact: true }).setInputFiles({ name: 'another-private.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByLabel('Демо-приклад підходить для перегляду', { exact: true })).not.toBeChecked();
  await page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true }).check();
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).not.toBeNull();
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).not.toMatch(/blob:|private|photo|approvals|data:image/);
  expect(bodies.join(' ')).not.toMatch(/blob:|private|data:image/);
  await page.getByRole('button', { name: /Прибрати фото/ }).click();
  await expect(page.getByRole('img', { name: 'Локальний портрет' })).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { revoked: string[] }).revoked.length)).toBeGreaterThanOrEqual(2);
  await page.getByLabel('Фото до 10 МБ', { exact: true }).setInputFiles({ name: 'reload-private.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('img', { name: 'Локальний портрет' })).toBeVisible();
  await page.getByLabel('Демо-приклад підходить для перегляду', { exact: true }).check();
  await page.reload(); page.once('dialog', (dialog) => dialog.accept()); await page.getByRole('button', { name: 'Відновити чернетку', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Локальний портрет' })).toHaveCount(0);
  await expect(page.getByLabel('Демо-приклад підходить для перегляду', { exact: true })).not.toBeChecked();
});

test('quota failure preserves current form in memory and never claims a successful save', async ({ page }) => {
  await page.addInitScript((k) => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === k) throw new DOMException('synthetic quota', 'QuotaExceededError');
      original.call(this, name, value);
    };
  }, key);
  await ready(page); await heroes(page);
  // Failed storage immediately clears the opt-in; check() wrongly requires it to stay checked.
  await page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true }).click();
  await expect(page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true })).toBeDisabled();
  await expect(page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true })).not.toBeChecked();
  await expect(page.getByLabel('Ім’я дитини', { exact: true })).toHaveValue('Яся');
  await expect(page.getByText('Не вдалося зберегти нові зміни. Вони залишаються лише у вкладці', { exact: true })).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
});

test('Enter advances the hero step instead of composing before adventure selection', async ({ page }) => {
  await ready(page); await heroes(page);
  await page.getByLabel('Ім’я дитини', { exact: true }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Оберіть пригоду', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Чернетку книги складено', exact: true })).toHaveCount(0);
});

test('bad photos and blank hero focus errors; Studio remains usable when storage is disabled', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  await ready(page); await page.getByRole('button', { name: 'Обрати героїв', exact: true }).click();
  await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await expect(page.getByLabel('Ім’я дитини', { exact: true })).toBeFocused();
  await page.getByLabel('Ім’я дитини', { exact: true }).fill('Яся');
  await page.getByLabel('Фото до 10 МБ', { exact: true }).setInputFiles({ name: 'bad.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('synthetic') });
  await expect(page.getByRole('alert').filter({ hasText: 'Оберіть JPEG' })).toBeVisible();
  await page.getByRole('button', { name: /Прибрати фото/ }).click();
  await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Чернетку книги складено' })).toBeVisible();
  await expect(page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true })).toBeDisabled();
});

test('unknown drafts are preserved and explicit deletion unlocks saving', async ({ page }) => {
  await page.addInitScript((k) => localStorage.setItem(k, '{"schemaVersion":99,"text":"synthetic"}'), key);
  await ready(page);
  await expect(page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true })).toBeDisabled();
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toContain('99');
  page.once('dialog', (dialog) => dialog.accept()); await page.getByRole('button', { name: 'Видалити чернетку', exact: true }).click();
  await expect(page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true })).toBeEnabled();
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
});

test('cross-tab changes pause autosave until explicit replacement; page does not overflow', async ({ page }) => {
  await ready(page); await heroes(page);
  await page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true }).check();
  const other = await page.context().newPage(); await other.goto('/studio');
  await other.evaluate((k) => { const data = JSON.parse(localStorage.getItem(k)!); data.brief.heroes[0].displayName = 'Інша чернетка'; localStorage.setItem(k, JSON.stringify(data)); }, key);
  await expect(page.getByRole('button', { name: 'Зберегти мою замість іншої', exact: true })).toBeVisible();
  await page.getByLabel('Ім’я дитини', { exact: true }).fill('Моя чернетка');
  await page.waitForTimeout(700);
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).brief.heroes[0].displayName, key)).toBe('Інша чернетка');
  page.once('dialog', (dialog) => dialog.accept()); await page.getByRole('button', { name: 'Зберегти мою замість іншої', exact: true }).click();
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).brief.heroes[0].displayName, key)).toBe('Моя чернетка');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await other.close();
});
