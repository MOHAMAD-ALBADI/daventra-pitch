import demoVideo from '../assets/demo.mp4';
import demoPoster from '../assets/demo-poster.jpg';
import { demo, market } from '../data/financials';
import { type Slide, delay, num, title } from './types';

const RATE = 1.5;

/* 04 — Product demonstration: a real recording inside the stage, the live product one key away. */
export const demoSlide: Slide = {
  theme: 'deep',
  steps: 1,
  rewind: true,
  sources: ['benchmark'],
  render: ({ t }) => `
    <div class="d-side">
      ${title(t.demo.title)}
      <dl class="d-metrics">
        <div class="rise" ${delay(300)}><dd>${num(`${demo.alertReductionPct}%`)}</dd><dt>${t.demo.m1}</dt></div>
        <div class="rise" ${delay(450)}><dd>${demo.trueFound}<i>${t.demo.of}</i>${demo.trueTotal}</dd><dt>${t.demo.m2}</dt></div>
      </dl>
      <p class="d-data rise" ${delay(550)}>${t.demo.data}</p>
      <p class="d-note rise" ${delay(600)}>${t.demo.note}</p>
      <div class="d-actions rise" ${delay(700)}>
        <button type="button" class="btn solid" data-play>${t.demo.play}</button>
        <button type="button" class="btn" data-live>${t.demo.live}</button>
      </div>
      <p class="d-url">${t.demo.live}: <a href="${demo.url}" target="_blank" rel="noopener"><bdi dir="ltr">${demo.url.replace('https://', '').replace(/\/$/, '')}</bdi></a></p>
      <p class="d-offline" hidden>${t.demo.offline}</p>
    </div>
    <figure class="d-screen rise" ${delay(250)}>
      <video src="${demoVideo}" poster="${demoPoster}" muted playsinline preload="auto"></video>
      <figcaption>${t.demo.caption}</figcaption>
    </figure>`,
  mount(el, c) {
    const video = el.querySelector('video')!;
    const screen = el.querySelector<HTMLElement>('.d-screen')!;
    const playBtn = el.querySelector<HTMLButtonElement>('[data-play]')!;
    const offline = el.querySelector<HTMLElement>('.d-offline')!;
    video.defaultPlaybackRate = video.playbackRate = RATE;
    const sync = () => { playBtn.textContent = video.paused ? c.t.demo.play : c.t.demo.pause; };
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    const toggle = () => { if (video.paused) void video.play().catch(() => {}); else video.pause(); };
    playBtn.addEventListener('click', toggle);
    screen.addEventListener('click', toggle);
    el.querySelector('[data-live]')!.addEventListener('click', () => {
      // A separate tab keeps the deck, and the presenter's place in it, untouched.
      offline.hidden = navigator.onLine;
      if (navigator.onLine) window.open(demo.appUrl, 'daventra-demo', 'noopener');
    });
    const reset = () => { video.pause(); video.currentTime = 0; el.classList.remove('theatre'); offline.hidden = true; };
    return {
      step(n) {
        const theatre = n >= 1;
        el.classList.toggle('theatre', theatre);
        // The presenter asked for it, so it plays even with motion reduced; never during capture.
        if (theatre && !el.closest('.capture')) { video.currentTime = 0; void video.play().catch(() => {}); }
        if (!theatre) video.pause();
      },
      leave: reset,
    };
  },
};

/* 05 — Market: three different measures, kept apart. */
export const marketSlide: Slide = {
  theme: 'light',
  steps: 0,
  sources: ['mm', 'cboLists', 'cbo'],
  render: ({ t }) => {
    const unit = (n: number, cls: string, from: number) =>
      `<span class="units ${cls}">${Array.from({ length: n }, (_, i) => `<i style="--d:${from + i * 30}ms"></i>`).join('')}</span>`;
    const count = (n: number, label: string, cls: string, ms: number) =>
      `<div class="m-count rise" ${delay(ms)}><p><b>${num(n)}</b>${label}</p>${unit(n, cls, ms + 150)}</div>`;
    const share = (market.globalFromUsdBn / market.globalToUsdBn) * 100;
    return `
      <div class="m-head">${title(t.market.title)}</div>
      <section class="m-col c0">
        <h2 class="rise" ${delay(200)}>${t.market.customers}</h2>
        ${count(market.banks, t.market.banks, 'a', 300)}
        ${count(market.exchangeHouses, t.market.exchanges, 'b', 450)}
        <p class="m-note rise" ${delay(700)}>${t.market.customersNote}</p>
      </section>
      <section class="m-col c1">
        <h2 class="rise" ${delay(350)}>${t.market.flows}</h2>
        <div class="m-big rise" ${delay(450)}>${t.dir === 'rtl'
          ? `${num(market.remittancesOmrBn)}<span class="m-unit">${t.market.bn} ريال</span>`
          : `<span class="m-unit">${t.market.omr}</span>${num(market.remittancesOmrBn)}<span class="m-unit">${t.market.bn}</span>`}</div>
        <p class="m-text rise" ${delay(550)}>${t.market.remit}</p>
        <p class="m-note rise" ${delay(700)}>${t.market.flowsNote}</p>
      </section>
      <section class="m-col c2">
        <h2 class="rise" ${delay(500)}>${t.market.software}</h2>
        <div class="m-big rise" ${delay(600)}>${num(`$${market.globalToUsdBn}`)}<span class="m-unit">${t.market.bn}</span></div>
        <p class="m-text rise" ${delay(700)}>${t.market.softwareCaption}</p>
        <div class="m-bars">
          <div class="mbar"><span>${num(market.globalFromYear)}</span><div><i style="--w:${share}%;--d:850ms"></i></div><b>${num(`$${market.globalFromUsdBn}`)}</b></div>
          <div class="mbar to"><span>${num(market.globalToYear)}</span><div><i style="--w:100%;--d:1000ms"></i></div><b>${num(`$${market.globalToUsdBn}`)}</b></div>
        </div>
        <p class="m-cagr rise" ${delay(1100)}><b>${num(`${market.cagrPct}%`)}</b> ${t.market.cagr}</p>
        <p class="m-note rise" ${delay(1200)}>${t.market.softwareNote}</p>
      </section>
      <div class="m-path rise" ${delay(900)}>${t.market.path.map((p, i) => `<span class="stop s${i}">${p}</span>`).join('<i></i>')}</div>
      <p class="m-motto rise" ${delay(1100)}>${t.market.motto}</p>`;
  },
};

/* 06 — Competitive landscape. */
type Mark = 'yes' | 'plan' | 'no' | 'names';
const MATRIX: Mark[][] = [
  // MOZN, WorkFusion, Silent Eight, DAVENTRA
  ['yes', 'yes', 'yes', 'yes'],
  ['names', 'no', 'no', 'yes'],
  ['no', 'no', 'no', 'plan'],
  ['no', 'no', 'no', 'plan'],
  ['yes', 'yes', 'yes', 'plan'],
  ['no', 'no', 'no', 'plan'],
];
const glyph: Record<'yes' | 'plan' | 'no', string> = {
  yes: '<svg viewBox="0 0 40 40" class="g yes" role="img" aria-label="yes"><rect width="40" height="40"/><path d="M10 21l7 7 14-15"/></svg>',
  plan: '<svg viewBox="0 0 40 40" class="g plan" role="img" aria-label="in product scope"><rect x="1.500" y="1.500" width="37" height="37"/><path d="M10 21l7 7 14-15"/></svg>',
  no: '<svg viewBox="0 0 40 40" class="g no" role="img" aria-label="not found"><path d="M12 20h16"/></svg>',
};
const vendors: [string, string][] = [['MOZN', 'mozn'], ['WorkFusion', 'workfusion'], ['Silent Eight', 'silenteight'], ['DAVENTRA', 'architecture']];

export const compare: Slide = {
  theme: 'dark',
  steps: 0,
  sources: ['mozn', 'workfusion', 'silenteight', 'architecture'],
  render: ({ t }) => `
    <div class="c-head">${title(t.compare.title)}</div>
    <table class="matrix">
      <thead><tr><th scope="col">${t.compare.capability}</th>${vendors.map(([v]) => `<th scope="col" class="${v === 'DAVENTRA' ? 'us' : ''}"><bdi dir="ltr">${v}</bdi></th>`).join('')}</tr></thead>
      <tbody>${t.compare.rows.map((r, i) => `
        <tr class="rise" ${delay(250 + i * 110)}><th scope="row">${r}</th>${MATRIX[i].map((m, j) => `<td class="${j === 3 ? 'us' : ''}">${m === 'names' ? `<span class="partial">${t.compare.arabicNames}</span>` : glyph[m]}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
    <div class="c-foot rise" ${delay(1000)}>
      <p class="c-motto">${t.compare.motto}</p>
      <ul class="c-legend">
        <li>${glyph.yes}${t.compare.legendYes}</li>
        <li>${glyph.plan}${t.compare.legendPlan}</li>
        <li>${glyph.no}${t.compare.legendNo}</li>
      </ul>
    </div>`,
};
