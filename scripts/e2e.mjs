// Drives the built deck from disk, offline, the way a presenter would. Usage: npm run test:e2e
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PAGES } from './pages.mjs';

const file = pathToFileURL(resolve('dist/index.html')).href;
const out = 'docs/screenshots/states';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, offline: true });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));

let failed = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? `  (${extra})` : ''}`);
};
const state = () => page.evaluate(() => ({
  hash: location.hash,
  active: [...document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('active')) + 1,
  activeCount: document.querySelectorAll('.slide.active').length,
  step: Number(document.querySelector('.slide.active')?.dataset.step),
  lang: document.documentElement.lang,
  dir: document.querySelector('.stage').dir,
  layer: !document.querySelector('.layer').hidden,
  nodes: document.getElementsByTagName('*').length,
}));
const press = async (key, wait = 120) => { await page.keyboard.press(key); await page.waitForTimeout(wait); };
const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });

await page.goto(file);
await page.waitForSelector('body[data-ready]');
let s = await state();
check('opens on slide 1 in English', s.active === 1 && s.lang === 'en' && s.dir === 'ltr');
await page.waitForTimeout(900);
await shot('cover-mid-animation');
await page.waitForTimeout(3000);
await shot('cover-settled');

await press('ArrowRight', 3200);
s = await state();
check('right arrow goes to slide 2', s.active === 2 && s.hash === '#2');
await shot('problem-live');

await press('Space', 1800);
s = await state(); check('space advances to slide 3', s.active === 3 && s.step === 0);
await shot('solution-step0');
await press('PageDown', 700); s = await state(); check('clicker (PageDown) reveals route', s.active === 3 && s.step === 1);
await shot('solution-step1');
await press('ArrowRight', 700); s = await state(); check('second reveal: human decision', s.step === 2);
await press('ArrowRight', 1500); s = await state(); check('then slide 4', s.active === 4 && s.step === 0);
await press('ArrowRight', 2500);
s = await state();
const video = await page.evaluate(() => { const v = document.querySelector('video'); return { t: v.currentTime, paused: v.paused, w: v.videoWidth }; });
check('demo recording plays offline', s.step === 1 && !video.paused && video.t > 0.5 && video.w > 0, `t=${video.t.toFixed(1)}s`);
await shot('demo-theatre');
await press('v', 300);
check('V pauses the recording', await page.evaluate(() => document.querySelector('video').paused));
await press('ArrowLeft', 700); s = await state(); check('left arrow leaves theatre', s.active === 4 && s.step === 0);
await press('ArrowLeft', 900); s = await state(); check('back to slide 3 fully revealed', s.active === 3 && s.step === 2);

await press('End', 900); s = await state(); check('End goes to slide 10', s.active === 10 && s.hash === '#10');
await press('ArrowRight'); s = await state(); check('no overflow past the last slide', s.active === 10);
await press('Home', 900); s = await state(); check('Home goes to slide 1', s.active === 1);
await press('ArrowLeft'); s = await state(); check('no underflow before the first slide', s.active === 1);

await page.goto(`${file}#8`); await page.waitForSelector('body[data-ready]'); await page.waitForTimeout(2200);
s = await state(); check('URL hash opens a slide directly', s.active === 8);
await shot('financials-live');
await press('l', 1600); s = await state(); check('L switches to Arabic, same slide', s.active === 8 && s.lang === 'ar' && s.dir === 'rtl');
await shot('financials-live-ar');
await press('l', 900); s = await state(); check('L switches back to English', s.lang === 'en' && s.active === 8);
await page.goto(`${file}#3`); await page.waitForSelector('body[data-ready]');
await press('ArrowRight'); await page.mouse.move(400, 400); await page.click('.lang'); await page.waitForTimeout(900);
s = await state(); check('language button keeps slide and reveal', s.active === 3 && s.step === 1 && s.lang === 'ar');
await page.click('.lang'); await page.waitForTimeout(400);

await press('g', 300); s = await state(); check('G opens the slide index', s.layer);
await shot('index');
await press('ArrowRight'); check('deck stays put behind a panel', (await state()).active === 3);
await page.click('[data-go="6"]'); await page.waitForTimeout(1800);
s = await state(); check('index jumps to slide 7', s.active === 7 && !s.layer && s.step === 0);
await page.click('.b-revenue'); await page.waitForTimeout(600);
check('revenue block opens the pricing view', (await state()).step === 1);
await shot('canvas-revenue');
await page.click('.views [data-set="0"] >> visible=true'); await page.waitForTimeout(600);
check('tab returns to the full canvas', (await state()).step === 0);
await page.click('.b-costs'); await page.waitForTimeout(600);
check('cost block opens the cost view', (await state()).step === 2);
await press('ArrowRight', 500); check('arrows still work after clicking a block', (await state()).active === 8);

await page.goto('about:blank'); await page.goto(`${file}#8`); await page.waitForSelector('body[data-ready]');
await press('e', 700); check('E opens how the projections are built', (await state()).step === 1);
await press('ArrowRight', 700); check('next leaves the build-up view for slide 9', (await state()).active === 9);
await press('ArrowLeft', 700); s = await state(); check('back into projections opens at the chart', s.active === 8 && s.step === 0);
check('public build has no judge panel', await page.evaluate(() => !document.querySelector('[data-act="details"]')));
await press('a', 300); check('A does nothing in the public build', !(await state()).layer);

await page.goto('about:blank'); await page.goto(`${file}#2`); await page.waitForSelector('body[data-ready]');
await page.click('[data-src="frontiers"] >> visible=true'); await page.waitForTimeout(300);
check('source opens its note', (await state()).layer);
await shot('source-popover');
await press('Escape');
await press('b'); check('B blanks the screen', await page.evaluate(() => !document.querySelector('.blank').hidden));
await press('b'); check('any key brings it back', await page.evaluate(() => document.querySelector('.blank').hidden));
await press('f', 500);
check('F enters fullscreen', await page.evaluate(() => Boolean(document.fullscreenElement)));
await press('f', 400);

// Hammer the controls: no leftover slides, no DOM growth.
const before = (await state()).nodes;
for (let i = 0; i < 60; i++) await page.keyboard.press(i % 3 ? 'ArrowRight' : 'ArrowLeft');
for (let i = 0; i < 20; i++) await page.keyboard.press(i % 2 ? 'End' : 'Home');
await press('l', 300); await press('l', 300);
await press('Home', 900);
s = await state();
check('one active slide after rapid input', s.activeCount === 1 && s.active === 1);
check('no DOM growth after repeated use', Math.abs(s.nodes - before) < 60, `${before} -> ${s.nodes}`);
const visible = await page.evaluate(() => [...document.querySelectorAll('.slide')].filter((e) => getComputedStyle(e).visibility === 'visible').length);
check('no ghost slides left visible', visible === 1, `${visible} visible`);

// Elements that must stay inside the 1920x1080 stage, in both languages.
for (const lang of ['en', 'ar']) {
  for (const { slide: n, step, name } of PAGES) {
    await page.goto('about:blank');
    await page.goto(`${file}?static=1&step=${step}${lang === 'ar' ? '&lang=ar' : ''}#${n}`);
    await page.waitForSelector('body[data-ready]');
    const bad = await page.evaluate(() => {
      const slide = document.querySelector('.slide.active');
      const stage = document.querySelector('.stage').getBoundingClientRect();
      const out = [];
      for (const e of slide.querySelectorAll('h1,h2,h3,p,li,th,td,b,dd,text,button,.g-agent,.portrait')) {
        const r = e.getBoundingClientRect();
        if (!r.width || getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility !== 'visible') continue;
        if (r.left < stage.left - 1 || r.right > stage.right + 1 || r.bottom > stage.bottom + 1 || r.top < stage.top - 1) out.push(`${e.tagName}:${e.textContent.trim().slice(0, 30)}`);
        if (e.matches('h1,h2,li,th,td,dd,button') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth) out.push(`clipped ${e.tagName}:${e.textContent.trim().slice(0, 30)}`);
      }
      // The source line must not collide with any content block.
      const src = slide.querySelector('.src')?.getBoundingClientRect();
      if (src) for (const e of slide.children) {
        if (e.matches('.src,canvas,.graph')) continue;
        const r = e.getBoundingClientRect();
        if (r.width && r.bottom > src.top + 1 && r.top < src.bottom && r.right > src.left && r.left < src.right) out.push(`source overlaps .${e.className}`);
      }
      // Boxed content must not spill out of its box.
      for (const e of slide.querySelectorAll('.block,.g-agent,.cv-unit,.rv-side,.fb-fund')) {
        if (getComputedStyle(e).visibility === 'visible' && e.scrollHeight > e.clientHeight + 2) out.push(`overflow ${e.scrollHeight - e.clientHeight}px .${e.className}`);
      }
      return out;
    });
    check(`${lang} slide ${name}: nothing clipped or overlapping`, bad.length === 0, bad.slice(0, 4).join(' | '));
  }
}

check('no console errors', errors.length === 0, errors.slice(0, 3).join(' | '));
console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks passed.');
await browser.close();
process.exitCode = failed ? 1 : 0;
