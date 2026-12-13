// Captures every slide of the built file, in both languages, straight from disk (offline).
// Usage: npm run shots [-- 1920x1080 1366x768]   (needs Microsoft Edge installed)
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PAGES } from './pages.mjs';

const sizes = process.argv.slice(2).length ? process.argv.slice(2) : ['1920x1080'];
const file = pathToFileURL(resolve('dist/index.html')).href;
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const errors = [];

for (const size of sizes) {
  const [width, height] = size.split('x').map(Number);
  for (const lang of ['en', 'ar']) {
    const context = await browser.newContext({ viewport: { width, height }, offline: true });
    const page = await context.newPage();
    page.on('console', (m) => m.type() === 'error' && errors.push(`${size} ${lang}: ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`${size} ${lang}: ${e.message}`));
    const dir = `docs/screenshots/${size}/${lang}`;
    mkdirSync(dir, { recursive: true });
    for (const { slide: n, step, name } of PAGES) {
      await page.goto('about:blank');
      await page.goto(`${file}?static=1&step=${step}${lang === 'ar' ? '&lang=ar' : ''}#${n}`);
      await page.waitForSelector('body[data-ready]');
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${dir}/${name}.png` });
    }
    await context.close();
  }
}
await browser.close();
console.log(errors.length ? errors.join('\n') : 'No console errors.');
