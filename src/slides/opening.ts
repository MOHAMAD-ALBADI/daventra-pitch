import { markSvg, MARK_VIEWBOX } from '../brand/logo';
import { createField } from '../engine/field';
import nboLogo from '../assets/nbo-logo.png';
import { problem } from '../data/financials';
import { type Slide, delay, num, title } from './types';

/* 01 — Cover: alerts resolve into the mark. */
export const cover: Slide = {
  theme: 'dark',
  steps: 0,
  sources: [],
  render: ({ t }) => `
    <canvas class="field" width="1920" height="1080"></canvas>
    <div class="cover-text">
      <div class="wordmark rise" dir="ltr" ${delay(500)}>DAVENTRA</div>
      <p class="cover-tag rise" ${delay(750)}>${t.cover.descriptor}</p>
      <p class="cover-desc rise" ${delay(950)}>${t.cover.tagline}</p>
    </div>
    <div class="cover-mark">${markSvg('', 'DAVENTRA')}</div>
    <div class="cover-foot rise" ${delay(1200)}><span class="cover-event"><span class="nbo"><img src="${nboLogo}" alt="NBO" width="164" height="59"></span>${t.cover.event}</span><span>${t.cover.place}</span></div>`,
  mount(el, c) {
    const size = 600;
    const height = (size * MARK_VIEWBOX.h) / MARK_VIEWBOX.w;
    const x = c.lang === 'ar' ? 150 : 1920 - 150 - size;
    const y = (1080 - height) / 2 - 30;
    const mark = el.querySelector<HTMLElement>('.cover-mark')!;
    mark.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${height}px`;
    const field = createField(el.querySelector('canvas')!, {
      box: { x, y, size },
      ink: '#E7E3DA', accent: '#F47B35', noise: '#5B728A', cell: 15, noiseCount: 420,
    });
    return { enter: () => field.play(c.still()), leave: () => field.stop() };
  },
};

/* 02 — The problem: a hundred alerts, sorted. */
export const problemSlide: Slide = {
  theme: 'light',
  steps: 0,
  sources: ['frontiers'],
  render: ({ t }) => {
    // Ten "investigate" squares at fixed, scattered positions; the other ninety are false matches.
    const real = new Set([7, 13, 28, 34, 41, 56, 62, 79, 85, 90]);
    const tiles = Array.from({ length: 100 }, (_, i) =>
      `<i class="${real.has(i) ? 'real' : 'noise'}" style="--d:${900 + ((i * 37) % 100) * 9}ms"></i>`).join('');
    return `
      <div class="p-head">${title(t.problem.title)}</div>
      <div class="p-stat rise" ${delay(250)}>
        ${t.problem.lead ? `<p class="p-lead">${t.problem.lead}</p>` : ''}
        <div class="p-num">${num(`${problem.falsePositivePct}%${t.problem.plus}`)}</div>
        <p class="p-cap">${t.problem.caption}</p>
      </div>
      <figure class="p-grid rise" ${delay(350)}>
        <div class="tiles" role="img" aria-label="${t.problem.legend}">${tiles}</div>
        <figcaption>
          <span class="key noise">${t.problem.legendFalse}</span>
          <span class="key real">${t.problem.legendReal}</span>
          <span class="key-note">${t.problem.legend}</span>
        </figcaption>
      </figure>
      <ul class="p-effects">${t.problem.effects.map((e, i) => `<li class="rise" ${delay(1700 + i * 160)}>${e}</li>`).join('')}</ul>`;
  },
};

/* 03 — The solution: one orchestrator, six agents, one accountable person. */
const ROUTE = [0, 1, 2];
const W = 1680;

export const solution: Slide = {
  theme: 'dark',
  steps: 2,
  sources: ['architecture'],
  render: ({ t, lang }) => {
    const rtl = lang === 'ar';
    const X = (x: number) => (rtl ? W - x : x);
    const rowY = (i: number) => 46 + i * 103;
    const hub = { x: 310, y: 303 };
    const human = { x: 1540, y: 303 };
    const [left, right] = [580, 1200];
    const curve = (x1: number, y1: number, x2: number, y2: number) => {
      const mid = (x1 + x2) / 2;
      return `M${X(x1)} ${y1}C${X(mid)} ${y1} ${X(mid)} ${y2} ${X(x2)} ${y2}`;
    };
    const wires = t.solution.agents.map((_, i) => `
      <path class="wire in ${ROUTE.includes(i) ? 'route' : ''}" d="${curve(hub.x + 112, hub.y, left, rowY(i))}"/>
      <path class="wire out ${ROUTE.includes(i) ? 'route' : ''}" d="${curve(right, rowY(i), human.x - 112, human.y)}"/>`).join('');
    const place = (x: number, y: number) => `left:${X(x)}px;top:${y}px`;
    return `
      <header class="s-head">${title(t.solution.title)}<p class="sub rise" ${delay(150)}>${t.solution.sub}</p></header>
      <div class="graph" dir="${rtl ? 'rtl' : 'ltr'}">
        <svg viewBox="0 0 ${W} 612" width="${W}" height="612" aria-hidden="true">
          ${wires}
          <path class="wire feed" d="${curve(80, hub.y, hub.x - 112, hub.y)}"/>
        </svg>
        <div class="g-alert rise" style="${place(50, hub.y)};--d:300ms"><i></i><span>${t.solution.alert}</span></div>
        <div class="g-hub rise" style="${place(hub.x, hub.y)};--d:350ms">${markSvg()}<span>${t.solution.orchestrator}</span></div>
        ${t.solution.agents.map(([name, what], i) => `
          <div class="g-agent ${ROUTE.includes(i) ? 'route' : ''} rise" style="${place((left + right) / 2, rowY(i))};--d:${650 + i * 90}ms"><b>${name}</b><span>${what}</span></div>`).join('')}
        <div class="g-human rise" style="${place(human.x, human.y)};--d:1200ms">
          <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="16" r="8"/><path d="M8 42c1.500-10 8-15 16-15s14.500 5 16 15"/></svg>
          <span>${t.solution.human}</span>
        </div>
      </div>
      <p class="s-principle rise" ${delay(1300)}>${t.solution.final}</p>
      <div class="s-notes rise" ${delay(1400)}><p>${t.solution.channel}</p><p>${t.solution.status}</p></div>
      <p class="s-route" data-reveal="1">${t.solution.route}</p>`;
  },
};
