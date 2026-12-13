import { markSvg, MARK_VIEWBOX } from '../brand/logo';
import { createField } from '../engine/field';
import nboLogo from '../assets/nbo-logo.png';
import { ask } from '../data/financials';
import { teamOrder, teamPhoto } from '../data/team';
import { type Slide, delay, fmt, num, title } from './types';

/* 09 — The founding team: five equals. */
export const team: Slide = {
  theme: 'light',
  steps: 0,
  sources: ['team'],
  render: ({ t }) => `
    <div class="t-head">${title(t.team.title)}</div>
    <ul class="people">${teamOrder.map((id, i) => {
      const [name, role] = t.team.members[id];
      const photo = teamPhoto(id);
      const initials = t.dir === 'rtl' ? name.charAt(0) : name.charAt(0) + name.split(' ').pop()!.charAt(0);
      return `<li class="rise" ${delay(200 + i * 110)}>
        <div class="portrait">${photo ? `<img src="${photo}" alt="${name}">` : `<span class="mono" aria-hidden="true">${initials}</span>`}</div>
        <h2>${name}</h2><p>${role}</p>
      </li>`;
    }).join('')}</ul>
    <p class="t-motto rise" ${delay(900)}>${t.team.motto}</p>`,
};

/* 10 — The proposed pilot, closing on the same resolving field as the cover. */
export const askSlide: Slide = {
  theme: 'dark',
  steps: 0,
  sources: ['budget'],
  render: ({ t }) => `
    <canvas class="field" width="1920" height="1080"></canvas>
    <div class="a-head">${title(t.ask.title)}</div>
    <div class="a-main">
      <div class="a-sum rise" ${delay(200)}><small>${t.ask.currency}</small>${num(fmt(ask.total))}</div>
      <p class="a-purpose rise" ${delay(300)}>${t.ask.purpose}</p>
      <div class="a-split rise" ${delay(450)} role="img" aria-label="${t.ask.use}">
        ${ask.items.map((it, i) => `<i class="seg s${i}" style="flex:${it.amount};--d:${600 + i * 120}ms"></i>`).join('')}
      </div>
      <table class="a-table rise" ${delay(550)}>
        <caption>${t.ask.use}</caption>
        <tbody>${ask.items.map((it, i) => `<tr><th scope="row"><i class="seg s${i}"></i>${t.ask.items[it.id]}</th><td>${num(fmt(it.amount))} ${t.ask.currency}</td></tr>`).join('')}
        <tr class="total"><th scope="row">${t.ask.total}</th><td>${num(fmt(ask.total))} ${t.ask.currency}</td></tr></tbody>
      </table>
      <div class="a-asks rise" ${delay(800)}>
        <h2>${t.ask.asks}</h2>
        <ol>${t.ask.steps.map((s, i) => `<li><b>${num(i + 1)}</b>${s}</li>`).join('')}</ol>
      </div>
    </div>
    <div class="a-mark">${markSvg('', 'DAVENTRA')}</div>
    <div class="a-lockup">
      <div class="wordmark rise" dir="ltr" ${delay(1700)}>DAVENTRA</div>
      <p class="a-close rise" ${delay(2000)}>${t.ask.close}</p>
      <div class="a-nbo rise" ${delay(2100)}><span class="nbo"><img src="${nboLogo}" alt="NBO" width="164" height="59"></span></div>
      <p class="a-note rise" ${delay(2200)}>${t.ask.note}</p>
    </div>`,
  mount(el, c) {
    const size = 320;
    const height = (size * MARK_VIEWBOX.h) / MARK_VIEWBOX.w;
    const x = c.lang === 'ar' ? 140 + (600 - size) / 2 : 1920 - 140 - 600 + (600 - size) / 2;
    const y = 250;
    el.querySelector<HTMLElement>('.a-mark')!.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${height}px`;
    const field = createField(el.querySelector('canvas')!, {
      box: { x, y, size },
      ink: '#E7E3DA', accent: '#F47B35', noise: '#5B728A', cell: 11, noiseCount: 160,
    });
    return { enter: () => field.play(c.still()), leave: () => field.stop() };
  },
};
