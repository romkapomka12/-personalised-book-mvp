import { test, expect, type Page } from '@playwright/test';

const key = 'yis:studio:draft:v1';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jE1cAAAAASUVORK5CYII=', 'base64');
const photo = (name: string) => ({ name, mimeType: 'image/png', buffer: png });
async function start(page: Page, count = 1) {
  await page.goto('/studio');
  await page.getByRole('button', { name: 'Обрати героїв', exact: true }).click();
  if (count > 1) await page.getByRole('button', { name: String(count), exact: true }).click();
  for (let i = 0; i < count; i++) await page.getByLabel('Ім’я дитини', { exact: true }).nth(i).fill(['Яся', 'Лев'][i]);
}
async function compose(page: Page) {
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Чернетку книги складено', exact: true })).toBeVisible();
}
type PhotoHarness = { finish: (index: number) => void; queued: number; created: string[]; revoked: string[] };
async function holdDecodes(page: Page) {
  await page.addInitScript(() => {
    const callbacks: (() => void)[] = [];
    const state: PhotoHarness = { finish: (i) => callbacks[i](), queued: 0, created: [], revoked: [] };
    (window as unknown as { photos: PhotoHarness }).photos = state;
    const Original = window.Image;
    window.Image = class extends Original {
      set src(_url: string) { void _url; callbacks.push(() => this.dispatchEvent(new Event('load'))); state.queued = callbacks.length; }
    };
    const create = URL.createObjectURL; const revoke = URL.revokeObjectURL;
    URL.createObjectURL = (blob) => { const url = create.call(URL, blob); state.created.push(url); return url; };
    URL.revokeObjectURL = (url) => { state.revoked.push(url); revoke.call(URL, url); };
  });
}
async function finish(page: Page, index: number) {
  await page.evaluate((i) => (window as unknown as { photos: PhotoHarness }).photos.finish(i), index);
}

for (const replacement of ['type', 'size', 'valid'] as const) {
  test(`pending photo A cannot replace or alter a newer ${replacement} selection B`, async ({ page }) => {
    await holdDecodes(page); await start(page);
    const input = page.getByLabel('Фото до 10 МБ', { exact: true });
    await input.setInputFiles(photo('pending-a.png'));
    await expect(page.getByRole('button', { name: 'Обрати пригоду', exact: true })).toBeDisabled();
    if (replacement === 'valid') {
      await input.setInputFiles(photo('current-b.png')); await finish(page, 1);
      const currentUrl = await page.getByRole('img', { name: 'Локальний портрет', exact: true }).getAttribute('src');
      await page.getByLabel('Демо-приклад підходить для перегляду', { exact: true }).check();
      await finish(page, 0);
      await expect(page.getByRole('img', { name: 'Локальний портрет', exact: true })).toHaveAttribute('src', currentUrl!);
      await expect(page.getByLabel('Демо-приклад підходить для перегляду', { exact: true })).toBeChecked();
      expect(await input.evaluate((node) => (node as HTMLInputElement).files?.[0]?.name)).toBe('current-b.png');
    } else {
      await input.setInputFiles(replacement === 'type'
        ? { name: 'invalid-b.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('synthetic') }
        : { name: 'empty-b.png', mimeType: 'image/png', buffer: Buffer.alloc(0) });
      const error = replacement === 'type' ? 'Оберіть JPEG, PNG або WebP' : 'Потрібне непорожнє фото до 10 МБ';
      await expect(page.getByText(error, { exact: true })).toBeVisible(); await finish(page, 0);
      await expect(page.getByText(error, { exact: true })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Локальний портрет', exact: true })).toHaveCount(0);
    }
    const state = await page.evaluate(() => { const p = (window as unknown as { photos: PhotoHarness }).photos; return { created: p.created, revoked: p.revoked }; });
    expect(state.revoked).toContain(state.created[0]);
    await expect(page.getByRole('button', { name: 'Обрати пригоду', exact: true })).toBeEnabled();
  });
}

test('removing a hero while decoding cannot restore their photo or affect the remaining hero', async ({ page }) => {
  await holdDecodes(page); await start(page, 2);
  await page.getByLabel('Фото до 10 МБ', { exact: true }).nth(1).setInputFiles(photo('removed-hero.png'));
  await page.getByRole('button', { name: '1', exact: true }).click(); await finish(page, 0);
  await expect(page.getByRole('img', { name: 'Локальний портрет', exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Ім’я дитини', { exact: true })).toHaveValue('Яся');
  await expect(page.getByRole('button', { name: 'Обрати пригоду', exact: true })).toBeEnabled();
  expect(await page.evaluate(() => { const p = (window as unknown as { photos: PhotoHarness }).photos; return p.revoked.includes(p.created[0]); })).toBe(true);
});

for (const failure of ['unavailable', 'remove-exception', 'conflict'] as const) {
  test(`confirmed deletion clears volatile state despite ${failure} and does not autosave or erase another copy`, async ({ page }) => {
    await holdDecodes(page);
    if (failure === 'unavailable') await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
    await start(page);
    if (failure !== 'unavailable') await page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true }).check();
    await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
    await page.getByRole('button', { name: /Таємниця ферми/ }).click(); await compose(page);
    await page.getByRole('button', { name: '2 Герої', exact: true }).click();
    const photoInput = page.getByLabel('Фото до 10 МБ', { exact: true });
    await photoInput.setInputFiles(photo('committed.png')); await finish(page, 0);
    await page.getByLabel('Демо-приклад підходить для перегляду', { exact: true }).check();
    await photoInput.setInputFiles(photo('pending-delete.png'));
    let other: Page | undefined;
    if (failure === 'remove-exception') await page.evaluate((k) => {
      const original = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function (name) { if (name === k) throw new Error('remove blocked'); original.call(this, name); };
    }, key);
    if (failure === 'conflict') {
      other = await page.context().newPage(); await other.goto('/studio');
      await other.evaluate((k) => { const data = JSON.parse(localStorage.getItem(k)!); data.brief.heroes[0].displayName = 'Інша вкладка'; localStorage.setItem(k, JSON.stringify(data)); }, key);
      await expect(page.getByRole('button', { name: 'Завантажити іншу чернетку', exact: true })).toBeVisible();
    }
    const before = failure === 'unavailable' ? null : await page.evaluate((k) => localStorage.getItem(k), key);
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Видалити чернетку', exact: true }).click(); await finish(page, 1);
    await expect(page.getByRole('heading', { name: 'З чого почнеться ваша історія?', exact: true })).toBeVisible();
    await expect(page.locator('figure img')).toHaveAttribute('src', '/studio/samples/machines-cover.svg');
    const message = failure === 'conflict'
      ? 'Дані поточної вкладки очищено. Збережену копію не видалено: її змінила інша вкладка'
      : 'Дані поточної вкладки очищено. Збережену копію видалити не вдалося; вона може залишатися в браузері';
    await expect(page.getByText(message, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Обрати героїв', exact: true }).click();
    await expect(page.getByLabel('Ім’я дитини', { exact: true })).toHaveValue('');
    await expect(page.getByRole('img', { name: 'Локальний портрет', exact: true })).toHaveCount(0);
    await expect(page.getByLabel('Демо-приклад підходить для перегляду', { exact: true })).not.toBeChecked();
    await expect(page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true })).not.toBeChecked();
    await page.waitForTimeout(700); // Cross the original autosave debounce, then its pagehide flush.
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    if (failure !== 'unavailable') expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(before);
    const state = await page.evaluate(() => { const p = (window as unknown as { photos: PhotoHarness }).photos; return { created: p.created, revoked: p.revoked }; });
    expect(state.revoked).toEqual(expect.arrayContaining(state.created));
    await other?.close();
  });
}

test('confirmed deletion cancels an in-flight composition instead of restoring its result', async ({ page }) => {
  await page.goto('/studio'); await page.getByRole('button', { name: /Творча студія/ }).click();
  await page.getByRole('button', { name: 'Обрати героїв', exact: true }).click();
  await page.getByLabel('Ім’я дитини', { exact: true }).fill('Яся');
  await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByLabel('Ваш задум', { exact: true }).fill('Лист для вітру');
  await page.getByLabel('Місце пригоди', { exact: true }).fill('Сад');
  await page.getByRole('button', { name: 'Скласти книгу', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Скасувати', exact: true })).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept()); await page.getByRole('button', { name: 'Видалити чернетку', exact: true }).click();
  await expect(page.getByText('Дані поточної вкладки очищено. Збережену копію видалено', { exact: true })).toBeVisible();
  await page.waitForTimeout(600);
  await expect(page.getByRole('heading', { name: 'З чого почнеться ваша історія?', exact: true })).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull();
});

test('cover follows pending mode/template while the result and previous plan remain a composed snapshot', async ({ page }) => {
  await start(page); await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByRole('button', { name: /Таємниця ферми/ }).click();
  await page.getByLabel('Зберігати текст та імена в цьому браузері', { exact: true }).check(); await compose(page);
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).step, key)).toBe(3);
  const farm = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).book, key);
  await page.evaluate((k) => { const draft = JSON.parse(localStorage.getItem(k)!); draft.brief.mode = 'creative'; draft.brief.titleOverride = 'Ще не складено'; draft.brief.heroes[0].displayName = 'Інше ім’я'; localStorage.setItem(k, JSON.stringify(draft)); }, key);
  await page.reload(); page.once('dialog', (dialog) => dialog.accept()); await page.getByRole('button', { name: 'Відновити чернетку', exact: true }).click();
  await expect(page.locator('figure img')).toHaveAttribute('src', '/studio/samples/farm-cover.svg');
  await expect(page.locator('figure h2')).toHaveText(farm.plan.title);
  await expect(page.locator('figure p')).toHaveText('Яся');
  await page.getByRole('button', { name: '1 Старт', exact: true }).click();
  await page.getByRole('button', { name: /Готова історія/ }).click();
  await expect(page.locator('figure img')).toHaveAttribute('src', '/studio/samples/farm-cover.svg');
  await page.getByRole('button', { name: /Творча студія/ }).click();
  await expect(page.locator('figure img')).toHaveAttribute('src', '/studio/samples/creative-sample.svg');
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).book, key)).toEqual(farm);
  await page.getByRole('button', { name: 'Обрати героїв', exact: true }).click(); await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByLabel('Ваш задум', { exact: true }).fill('Лист для вітру'); await page.getByLabel('Місце пригоди', { exact: true }).fill('Сад'); await compose(page);
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).book.plan.source.provider, key)).toBe('mock');
  const creative = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).book, key);
  await page.getByRole('button', { name: '1 Старт', exact: true }).click(); await page.getByRole('button', { name: /Готова історія/ }).click();
  await expect(page.locator('figure img')).toHaveAttribute('src', '/studio/samples/farm-cover.svg');
  await page.getByRole('button', { name: 'Обрати героїв', exact: true }).click(); await page.getByRole('button', { name: 'Обрати пригоду', exact: true }).click();
  await page.getByRole('button', { name: /День великих машин/ }).click(); await page.getByRole('button', { name: '1 Старт', exact: true }).click();
  await expect(page.locator('figure img')).toHaveAttribute('src', '/studio/samples/machines-cover.svg');
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).book, key)).toEqual(creative);
});
