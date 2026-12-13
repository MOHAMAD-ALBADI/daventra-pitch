import { en, type Content } from '../content/en';
import { ar } from '../content/ar';
import { sourceById } from '../data/sources';
import { demo } from '../data/financials';
import { appendix } from '#appendix';
import type { Slide, SlideHandle } from '../slides/types';
import { markSvg } from '../brand/logo';

type Lang = 'en' | 'ar';
const W = 1920;
const H = 1080;

export function startDeck(root: HTMLElement, slides: Slide[]) {
  const params = new URLSearchParams(location.search);
  const capture = params.has('static');
  let lang: Lang = params.get('lang') === 'ar' ? 'ar' : 'en';
  let t: Content = lang === 'ar' ? ar : en;
  let index = hashIndex();
  let step = Number(params.get('step') ?? 0);
  let calm = capture || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sections: HTMLElement[] = [];
  let handles: SlideHandle[] = [];
  let leaveTimer = 0;
  let idleTimer = 0;

  root.innerHTML = `<div class="stage"><div class="slides"></div><div class="chrome"></div><div class="layer" hidden></div><div class="blank" hidden></div></div>`;
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const holder = root.querySelector<HTMLElement>('.slides')!;
  const chrome = root.querySelector<HTMLElement>('.chrome')!;
  const layer = root.querySelector<HTMLElement>('.layer')!;
  const blank = root.querySelector<HTMLElement>('.blank')!;
  const still = () => calm;

  function hashIndex() {
    const n = parseInt(location.hash.slice(1), 10);
    return Number.isFinite(n) ? Math.min(Math.max(n, 1), slides.length) - 1 : 0;
  }

  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
  }

  function sourceLine(slide: Slide) {
    if (!slide.sources.length) return '';
    const label = slide.sources.length > 1 ? t.ui.sources : t.ui.source;
    return `<footer class="src"><span>${label}:</span>${slide.sources.map((id) =>
      `<button type="button" data-src="${id}">${sourceById(id).label[lang]}</button>`).join('')}</footer>`;
  }

  function build() {
    handles.forEach((h) => h.leave?.());
    document.documentElement.lang = lang;
    stage.dir = t.dir;
    document.title = `DAVENTRA · ${t.cover.tagline}`;
    holder.innerHTML = slides.map((s, i) =>
      `<section class="slide theme-${s.theme} sl-${i + 1}" aria-roledescription="slide" aria-label="${i + 1}. ${t.nav[i]}" inert>${s.render({ t, lang, still })}${sourceLine(s)}</section>`).join('');
    sections = [...holder.querySelectorAll<HTMLElement>('.slide')];
    handles = slides.map((s, i) => s.mount?.(sections[i], { t, lang, still }) ?? {});
    buildChrome();
  }

  function buildChrome() {
    chrome.innerHTML = `
      <button type="button" class="lang" dir="ltr" data-act="lang" aria-label="Language">
        <span class="${lang === 'en' ? 'on' : ''}">EN</span><i></i><span class="${lang === 'ar' ? 'on' : ''}">عربي</span>
      </button>
      <div class="progress" aria-hidden="true">${slides.map(() => '<i></i>').join('')}</div>
      <nav class="bar" dir="ltr" aria-label="${t.ui.index}">
        <button type="button" data-act="prev" title="${t.ui.prev}" aria-label="${t.ui.prev}">‹</button>
        <button type="button" data-act="index" class="count"></button>
        <button type="button" data-act="next" title="${t.ui.next}" aria-label="${t.ui.next}">›</button>
        ${appendix ? `<button type="button" data-act="details">${t.ui.details}</button>` : ''}
        <button type="button" data-act="motion">${t.ui.motion}</button>
        <button type="button" data-act="full">${t.ui.fullscreen}</button>
        <button type="button" data-act="restart">${t.ui.restart}</button>
      </nav>`;
  }

  function paint(direction = 1) {
    const slide = slides[index];
    step = Math.min(Math.max(step, 0), slide.steps + (slide.extra ?? 0));
    stage.dataset.theme = slide.theme;
    stage.style.setProperty('--dir', String(direction * (t.dir === 'rtl' ? -1 : 1)));
    document.body.dataset.theme = slide.theme;
    stage.classList.toggle('calm', calm);
    sections[index].querySelectorAll('[role="tab"][data-set]').forEach((e) =>
      e.setAttribute('aria-selected', String(Number((e as HTMLElement).dataset.set) === step)));
    sections[index].querySelectorAll<HTMLElement>('[data-reveal]').forEach((e) =>
      e.classList.toggle('on', step >= Number(e.dataset.reveal)));
    sections[index].dataset.step = String(step);
    chrome.querySelector('.count')!.textContent = `${index + 1} / ${slides.length}`;
    chrome.querySelectorAll('.progress i').forEach((e, i) => e.classList.toggle('on', i <= index));
    chrome.querySelector('[data-act="motion"]')!.setAttribute('aria-pressed', String(calm));
    history.replaceState(null, '', `${location.pathname}${location.search}#${index + 1}`);
  }

  function show(i: number, atStep = 0, direction = 1) {
    const prev = sections.findIndex((s) => s.classList.contains('active'));
    closeLayer();
    index = i;
    step = atStep;
    clearTimeout(leaveTimer);
    // Only the outgoing and incoming slides are ever visible, however fast the keys are.
    sections.forEach((s, k) => {
      s.classList.remove('leaving');
      if (k !== i) { s.classList.remove('active'); s.inert = true; }
    });
    if (prev >= 0 && prev !== i) {
      handles[prev].leave?.();
      sections[prev].classList.add('leaving');
      leaveTimer = window.setTimeout(() => sections[prev].classList.remove('leaving'), 450);
    }
    const next = sections[i];
    next.inert = false;
    paint(direction);
    if (prev !== i) {
      void next.offsetWidth;
      next.classList.add('active');
      handles[i].enter?.();
    }
    if (step > 0) handles[i].step?.(step);
  }

  function setStep(n: number) {
    step = n;
    paint();
    handles[index].step?.(step);
  }

  function forward() {
    if (step < slides[index].steps) setStep(step + 1);
    else if (index < slides.length - 1) show(index + 1, 0, 1);
  }

  function back() {
    if (step > 0) setStep(step - 1);
    // Returning to a slide shows it fully revealed, unless it is one that opens at rest.
    else if (index > 0) show(index - 1, slides[index - 1].rewind ? 0 : slides[index - 1].steps, -1);
  }

  function setLang(next: Lang) {
    const keepStep = step;
    lang = next;
    t = lang === 'ar' ? ar : en;
    const url = new URL(location.href);
    if (lang === 'ar') url.searchParams.set('lang', 'ar'); else url.searchParams.delete('lang');
    history.replaceState(null, '', url);
    build();
    show(index, keepStep);
  }

  function closeLayer() {
    layer.hidden = true;
    layer.innerHTML = '';
    layer.className = 'layer';
  }

  function openLayer(kind: string, html: string) {
    layer.className = `layer ${kind}`;
    layer.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><button type="button" class="x" data-act="close">${t.ui.close}</button>${html}</div>`;
    layer.hidden = false;
    layer.querySelector<HTMLButtonElement>('.x')!.focus();
  }

  function openSource(id: string) {
    const s = sourceById(id);
    openLayer('pop', `<h2>${s.label[lang]}</h2><p>${s.note[lang]}</p>${s.url ? `<a class="btn" href="${s.url}" target="_blank" rel="noopener">${t.ui.openSource}</a>` : ''}`);
  }

  function openIndex() {
    openLayer('index', `<h2>${t.ui.index}</h2><ol>${t.nav.map((n, i) =>
      `<li><button type="button" data-go="${i}" class="${i === index ? 'on' : ''}"><b><bdi dir="ltr">${i + 1}</bdi></b>${n}</button></li>`).join('')}</ol>`);
  }

  function openDetails(tab = 0) {
    if (!appendix) return;
    const panels = appendix.panels(t, lang);
    openLayer('details', `<h2>${appendix.title(lang)}</h2>
      <div class="tabs" role="tablist">${appendix.tabs(lang).map((n, i) =>
        `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === tab}">${n}</button>`).join('')}</div>
      <div class="tab-body" role="tabpanel">${panels[tab]}</div>`);
  }

  function fullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => {});
  }

  const openDemo = () => { if (navigator.onLine) window.open(demo.appUrl, 'daventra-demo', 'noopener'); };

  const actions: Record<string, () => void> = {
    next: forward,
    prev: back,
    lang: () => setLang(lang === 'en' ? 'ar' : 'en'),
    index: () => (layer.classList.contains('index') ? closeLayer() : openIndex()),
    details: () => (layer.classList.contains('details') ? closeLayer() : openDetails()),
    motion: () => { calm = !calm; paint(); },
    full: fullscreen,
    restart: () => { sections.forEach((s) => s.classList.remove('active')); show(0); },
    close: closeLayer,
  };

  stage.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act],[data-src],[data-go],[data-tab],[data-set]');
    if (!el) {
      if (e.target === layer) closeLayer();
      return;
    }
    const { act, src, go, tab, set } = el.dataset;
    el.blur();
    if (set !== undefined) { setStep(Number(set)); return; }
    if (act && actions[act]) actions[act]();
    else if (src) openSource(src);
    else if (go !== undefined) show(Number(go));
    else if (tab !== undefined) openDetails(Number(tab));
  });
  blank.addEventListener('click', () => { blank.hidden = true; });

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const onControl = (e.target as HTMLElement).closest?.('button, a');
    if (!blank.hidden) { blank.hidden = true; e.preventDefault(); return; }
    if (k === 'escape') { closeLayer(); return; }
    if ((k === ' ' || k === 'enter') && onControl) return; // let the focused control act
    const map: Record<string, () => void> = {
      arrowright: forward, pagedown: forward, ' ': forward, enter: forward, arrowdown: forward,
      arrowleft: back, pageup: back, arrowup: back, backspace: back,
      home: () => show(0),
      end: () => show(slides.length - 1),
      f: actions.full, l: actions.lang, g: actions.index, a: actions.details, m: actions.motion, r: actions.restart,
      b: () => { blank.hidden = false; }, '.': () => { blank.hidden = false; },
      d: openDemo,
      // E toggles the extra view of a slide (how the projections are built).
      e: () => { const s = slides[index]; if (s.extra) setStep(step > s.steps ? s.steps : s.steps + 1); },
      v: () => sections[index].querySelector<HTMLButtonElement>('[data-play]')?.click(),
    };
    // Arabic keyboard layout: map by physical key as well.
    const code = e.code.startsWith('Key') ? e.code.slice(3).toLowerCase() : '';
    const name = map[k] ? k : code;
    const run = map[name];
    // While a panel is open the deck stays where it is.
    if (!run || (!layer.hidden && !['l', 'f', 'g', 'a'].includes(name))) return;
    e.preventDefault();
    if (!e.repeat) run();
  });

  let touchX = 0;
  addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50 && layer.hidden) ((dx < 0) !== (t.dir === 'rtl') ? forward : back)();
  }, { passive: true });

  // Controls fade out while presenting.
  addEventListener('mousemove', () => {
    stage.classList.add('awake');
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => { stage.classList.remove('awake'); document.body.classList.add('idle'); }, 2200);
  });
  addEventListener('resize', fit);
  addEventListener('hashchange', () => { const i = hashIndex(); if (i !== index) show(i); });

  const icon = document.createElement('link');
  icon.rel = 'icon';
  icon.href = `data:image/svg+xml,${encodeURIComponent(markSvg()
    .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    .replace(/class="m-ink"/g, 'fill="#5B728A"')
    .replace('class="m-fold"', 'fill="#F47B35"'))}`;
  document.head.appendChild(icon);

  if (capture) stage.classList.add('capture');
  fit();
  build();
  // Wait for bundled fonts so the first paint never reflows.
  void document.fonts.ready.then(() => {
    show(index, step);
    document.body.dataset.ready = '1';
  });
}
