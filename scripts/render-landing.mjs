import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const base = process.env.SCREENSHOT_BASE_URL || 'http://127.0.0.1:3100';
await mkdir('docs/design', { recursive: true });
const browser = await chromium.launch();
try {
  for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.goto(base, { waitUntil: 'networkidle' });
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) throw new Error(`${name}: horizontal overflow`);
    await page.screenshot({ path: `docs/design/temporary-${name}.png`, fullPage: true });
    await page.close();
  }
} finally { await browser.close(); }
