// Renders the built deck to two PDFs (English and Arabic), one slide per 1920x1080 page.
import { chromium } from 'playwright-core';
import { mkdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PAGES } from './pages.mjs';

const file = pathToFileURL(resolve('dist/index.html')).href;
mkdirSync('dist', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.5, offline: true });
const page = await context.newPage();
const printer = await (await browser.newContext()).newPage();

for (const lang of ['en', 'ar']) {
  const sheets = [];
  for (const { slide: n, step } of PAGES) {
    await page.goto('about:blank');
    await page.goto(`${file}?static=1&step=${step}${lang === 'ar' ? '&lang=ar' : ''}#${n}`);
    await page.waitForSelector('body[data-ready]');
    await page.waitForTimeout(400);
    const jpg = (await page.screenshot({ type: 'jpeg', quality: 90 })).toString('base64');
    const link = n === 4 ? '<a href="https://faisal-bice.vercel.app/" style="position:absolute;left:0;top:700px;width:100%;height:200px"></a>' : '';
    sheets.push(`<section><img src="data:image/jpeg;base64,${jpg}">${link}</section>`);
  }
  await printer.setContent(`<style>@page{size:1920px 1080px;margin:0}body{margin:0}section{position:relative;width:1920px;height:1080px;overflow:hidden;break-after:page}section:last-child{break-after:auto}img{width:1920px;height:1080px;display:block}</style>${sheets.join('')}`);
  const path = `dist/DAVENTRA_Pitch_${lang.toUpperCase()}.pdf`;
  await printer.pdf({ path, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  console.log(path, `${(statSync(path).size / 1e6).toFixed(1)} MB`);
}
await browser.close();
