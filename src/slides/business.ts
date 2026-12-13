import {
  USD_PER_OMR, aiCostPerAlert, ask, costPlan, customers, deliveryKeys, earlyLosses, fees, firstProfitableYear,
  operatingKeys, paidPilots, projection, tiers, unitEconomics, workfusion, years, y5,
} from '../data/financials';
import type { Content } from '../content/en';
import { type Slide, delay, fmt, num, title, views } from './types';

const n = (v: number) => num(fmt(Math.round(v)));
const dec = (v: number, d: number) => num(v.toFixed(d));
const table = (cls: string, head: string[], rows: string[][], strong: number[] = []) => `
  <table class="d-table ${cls}">
    ${head.length ? `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}
    <tbody>${rows.map((r, i) => `<tr class="${strong.includes(i) ? 'strong' : ''}">${r.map((v, j) => (j ? `<td>${v}</td>` : `<th scope="row">${v}</th>`)).join('')}</tr>`).join('')}</tbody>
  </table>`;

/* 07 — Business Model Canvas: the original nine-block structure, then pricing and costs. */
const ORDER = ['partners', 'activities', 'resources', 'value', 'relations', 'channels', 'segments', 'costs', 'revenue'] as const;
const setupRange = () => num(`${fmt(fees.setupMin)}–${fmt(fees.setupMax)}`);

function revenueBlock(t: Content) {
  const b = t.bmc.revenue;
  return `<h2>${b.h}<span>${b.lead}</span></h2>
    <div class="money-cols">
      <table class="tier-mini"><tbody>${tiers.map((x) => `
        <tr><th scope="row">${t.bmc.segmentsShort[x.id]}<span>${n(x.alerts)} ${b.perYear}</span></th><td>${n(x.price)}<small>${t.market.omr}</small></td></tr>`).join('')}
      </tbody></table>
      <ul class="fees">
        <li><b>${setupRange()}</b>${b.setup}</li>
        <li><b>${n(fees.pilot)}</b>${b.pilot}</li>
        <li>${b.private}</li>
      </ul>
    </div>`;
}

function costBlock(t: Content) {
  const b = t.bmc.costs;
  const other = y5.operating - costPlan.payroll[4];
  const groups: [string, number][] = [[b.groups.delivery, y5.delivery], [b.groups.team, costPlan.payroll[4]], [b.groups.other, other], [b.groups.tax, y5.tax]];
  return `<h2>${b.h}</h2>
    <div class="money-cols">
      <dl class="cost-big">
        <div><dt>${b.y1}</dt><dd>${n(years[0].expenses)}<small>${t.market.omr}</small></dd><dd class="sm">${b.y1Note} ${n(ask.total)}</dd></div>
        <div><dt>${b.y5}</dt><dd>${n(y5.expenses)}<small>${t.market.omr}</small></dd></div>
      </dl>
      <ul class="cost-groups">${groups.map(([label, v]) => `<li><span>${label}</span><b>${n(v)}</b></li>`).join('')}</ul>
    </div>`;
}

function revenueView(t: Content) {
  const r = t.bmc.rev;
  const omr = `<small>${t.market.omr}</small>`;
  return `
    <section class="b-view v1">
      <h2 class="view-title">${r.title}</h2>
      <div class="rv-main">
        ${table('big', [r.customer, r.volume, r.licence, r.perAlert], tiers.map((x, i) => [
          t.bmc.segmentsShort[x.id], n(x.alerts), `${n(x.price)} ${omr}`, `${dec(unitEconomics[i].revenuePerAlert, 3)} ${omr}`,
        ]))}
        <h3>${r.how}</h3>
        <ul class="points">${r.points.map((p) => `<li>${p}</li>`).join('')}</ul>
        <ul class="chips">
          <li><b>${setupRange()} ${omr}</b>${t.bmc.revenue.setup}</li>
          <li><b>${n(fees.pilot)} ${omr}</b>${t.bmc.revenue.pilot}</li>
          <li class="text">${t.bmc.revenue.private}</li>
        </ul>
      </div>
      <aside class="rv-side">
        <h3>${r.compare}</h3>
        ${table('', [r.volume, r.wf, r.ours], tiers.map((x) => [n(x.alerts), n(Math.round(workfusion[x.id] / USD_PER_OMR / 100) * 100), n(x.price)]))}
        <p class="fine">${r.compareNote}</p>
      </aside>
    </section>`;
}

function costView(t: Content) {
  const c = t.bmc.cost;
  const names = t.bmc.costNames;
  const lines = [...deliveryKeys, ...operatingKeys].map((k) => [names[k], n(costPlan[k][4])]);
  return `
    <section class="b-view v2">
      <h2 class="view-title">${c.title}</h2>
      <div class="cv-pilot">
        <h3>${c.pilot}</h3>
        ${table('', [], [...ask.items.map((i) => [t.bmc.pilotItems[i.id], n(i.amount)]), [c.total, n(ask.total)]], [ask.items.length])}
        <p class="fine">${c.pilotNote}</p>
      </div>
      <div class="cv-y5">
        <h3>${c.y5}</h3>
        ${table('', [], [...lines, [names.tax, n(y5.tax)], [c.total, n(y5.expenses)]], [lines.length + 1])}
      </div>
      <div class="cv-unit">
        <h3>${c.unit}</h3>
        ${table('unit', ['', ...tiers.map((x) => n(x.alerts))], [
          [c.licence, ...unitEconomics.map((u) => n(u.price))],
          [c.revAlert, ...unitEconomics.map((u) => dec(u.revenuePerAlert, 3))],
          [c.techAlert, ...unitEconomics.map((u) => dec(u.technicalPerAlert, 3))],
          [c.fullAlert, ...unitEconomics.map((u) => dec(u.deliveryPerAlert, 3))],
          [c.margin, ...unitEconomics.map((u) => num(`${u.grossMarginPct.toFixed(0)}%`))],
        ], [4])}
        <p class="fine">${c.note.replace('0.008', num(aiCostPerAlert.toFixed(3)))}</p>
      </div>
    </section>`;
}

export const canvas: Slide = {
  theme: 'light',
  steps: 2,
  rewind: true,
  sources: ['bmc', 'aws'],
  render: ({ t }) => `
    <header class="b-head">${title(t.bmc.title)}${views(t.bmc.views)}</header>
    <div class="bmc">${ORDER.map((k, i) => {
      const cls = `block b-${k} rise`;
      if (k === 'revenue') return `<div class="${cls} money" data-set="1" ${delay(150 + i * 70)}>${revenueBlock(t)}</div>`;
      if (k === 'costs') return `<div class="${cls} money" data-set="2" ${delay(150 + i * 70)}>${costBlock(t)}</div>`;
      const b = t.bmc.blocks[k];
      return `<div class="${cls}" ${delay(150 + i * 70)}><h2>${b.h}</h2><ul>${b.items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
    }).join('')}</div>
    <div class="b-flow rise" ${delay(900)}>
      <span class="flow-label">${t.bmc.flowLabel}</span>
      ${t.bmc.flow.map((f) => `<span class="flow-step">${f}</span>`).join('<svg viewBox="0 0 80 16" class="flow-arrow" aria-hidden="true"><path d="M0 8h74M66 2l8 6-8 6"/></svg>')}
    </div>
    ${revenueView(t)}
    ${costView(t)}`,
};

/* 08 — Financial projections: one axis, losses below the line, table aligned to the bars. */
const COL = 190;
const LABEL = 210;
const CHART_W = LABEL + COL * 5;
const MAX = 1100;
const MIN = -60;
const PLOT = 360;
const y = (v: number) => ((MAX - v) / (MAX - MIN)) * PLOT + 40;

function buildUp(t: Content) {
  const b = t.fin.build;
  const head = [b.segment, b.price, ...projection.map((r) => `${t.fin.year} ${num(r.year)}`)];
  const cell = (v: number) => (v ? n(v) : '—');
  const rows = [
    ...tiers.map((x) => [t.bmc.segmentsShort[x.id], n(x.price), ...customers[x.id].map(cell)]),
    [b.pilots, n(fees.pilot), ...paidPilots.map(cell)],
    [b.contracts, '', ...years.map((r) => n(r.contracts))],
    [b.revenue, '', ...projection.map((r) => n(r.revenue))],
  ];
  const br = b.rows;
  const bridge = [
    [br.revenue, n(y5.revenue)], [br.delivery, n(y5.delivery)], [br.gross, `${num(`${y5.grossMarginPct.toFixed(0)}%`)} · ${n(y5.gross)}`],
    [br.opex, n(y5.operating)], [br.pbt, n(y5.beforeTax)], [br.tax, n(y5.tax)], [br.net, `${num(`${y5.netMarginPct.toFixed(1)}%`)} · ${n(y5.net)}`],
  ];
  return `
    <section class="f-build">
      <div class="fb-customers">
        <h3>${b.customers}</h3>
        ${table('grid', head, rows, [tiers.length + 1, tiers.length + 2])}
        <p class="fb-y5">${b.y5rev}: ${num(`${tiers.map((x) => `${customers[x.id][4]} × ${fmt(x.price)}`).join(' + ')} = ${fmt(y5.revenue)}`)}</p>
      </div>
      <div class="fb-bridge"><h3>${b.bridge}</h3>${table('', [], bridge, [2, 6])}</div>
      <div class="fb-assume">
        <h3>${b.assumptions}</h3><ul class="points">${b.points.map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>
      <p class="fb-fund">${b.funding.replace('33,000', num(fmt(earlyLosses))).replace('15,000', num(fmt(ask.total))).replace('18,000', num(fmt(earlyLosses - ask.total)))}</p>
    </section>`;
}

export const financialsSlide: Slide = {
  theme: 'dark',
  steps: 0,
  extra: 1,
  rewind: true,
  sources: ['scenario', 'tax'],
  render: ({ t, lang }) => {
    const rtl = lang === 'ar';
    const colStart = (i: number) => (rtl ? CHART_W - LABEL - COL * (i + 1) : LABEL + COL * i);
    const zero = y(0);
    const k = rtl ? '' : 'K'; // the Arabic table is headed "in thousands"
    const bars = projection.map((r, i) => {
      const cx = colStart(i) + COL / 2;
      const rev = cx + (rtl ? 4 : -62);
      const net = cx + (rtl ? -62 : 4);
      const loss = r.net < 0;
      return `
        <rect class="col rev" x="${rev}" y="${y(r.revenue)}" width="58" height="${zero - y(r.revenue)}" style="--d:${500 + i * 130}ms"/>
        <rect class="col net ${loss ? 'loss' : ''}" x="${net}" y="${loss ? zero : y(r.net)}" width="58" height="${Math.max(3, Math.abs(y(r.net) - zero))}" style="--d:${620 + i * 130}ms"/>
        <text class="val" x="${rev + 29}" y="${y(r.revenue) - 12}">${fmt(r.revenue)}</text>
        <text class="val netv" x="${net + 29}" y="${(loss ? zero : y(r.net)) - 12}" direction="ltr">${r.net < 0 ? '−' : ''}${fmt(Math.abs(r.net))}</text>`;
    }).join('');
    const from = colStart(firstProfitableYear - 1);
    const markX = rtl ? from + COL : from;
    const row = (label: string, cls: string, values: string[]) =>
      `<tr class="${cls}"><th scope="row">${label}</th>${values.map((v) => `<td>${v}</td>`).join('')}</tr>`;
    const kpi = (v: string, label: string, ms: number, cls = '') =>
      `<div class="kpi ${cls} rise" ${delay(ms)}><b>${v}</b><span>${label}</span></div>`;
    const omr = (v: number) => `${n(v)}<small>${t.market.omr}</small>`;
    return `
      <div class="f-head">${title(t.fin.title)}${views(t.fin.views)}</div>
      <div class="f-kpis">
        <h2 class="rise" ${delay(250)}>${t.fin.scenario}</h2>
        ${kpi(omr(y5.revenue), t.fin.revenue, 350, 'wide')}
        ${kpi(omr(y5.net), t.fin.net, 450, 'wide accent')}
        ${kpi(num(`${y5.grossMarginPct.toFixed(0)}%`), t.fin.gross, 550)}
        ${kpi(num(`${y5.netMarginPct.toFixed(1)}%`), t.fin.margin, 600)}
        ${kpi(t.fin.profitableValue, t.fin.profitable, 650, 'word')}
        ${kpi(num(y5.contracts), t.fin.contracts, 700)}
      </div>
      <div class="f-chart">
        <div class="f-legend"><span class="key rev">${t.fin.rowRevenue}</span><span class="key net">${t.fin.rowNet}</span><span class="units-note">${t.fin.units}</span></div>
        <svg viewBox="0 0 ${CHART_W} 430" width="${CHART_W}" height="430" role="img" aria-label="${t.fin.title}">
          <line class="grid" x1="0" x2="${CHART_W}" y1="${y(500)}" y2="${y(500)}"/>
          <line class="grid" x1="0" x2="${CHART_W}" y1="${y(1000)}" y2="${y(1000)}"/>
          <text class="tick" x="${rtl ? CHART_W - 6 : 6}" y="${y(500) - 8}" text-anchor="${rtl ? 'end' : 'start'}" direction="ltr">500</text>
          <text class="tick" x="${rtl ? CHART_W - 6 : 6}" y="${y(1000) - 8}" text-anchor="${rtl ? 'end' : 'start'}" direction="ltr">1,000</text>
          <line class="profit-mark" x1="${markX}" x2="${markX}" y1="70" y2="${zero}"/>
          <text class="profit-label" x="${markX + (rtl ? 14 : -14)}" y="62" text-anchor="middle">${t.fin.profitFrom}</text>
          ${bars}
          <line class="zero" x1="0" x2="${CHART_W}" y1="${zero}" y2="${zero}"/>
        </svg>
        <table class="f-table" style="width:${CHART_W}px">
          <colgroup><col style="width:${LABEL}px">${`<col style="width:${COL}px">`.repeat(5)}</colgroup>
          <thead><tr><th scope="col">${t.fin.year}</th>${projection.map((r) => `<th scope="col">${num(r.year)}</th>`).join('')}</tr></thead>
          <tbody>
            ${row(t.fin.rowRevenue, 'rev', projection.map((r) => num(`${fmt(r.revenue)}${k}`)))}
            ${row(t.fin.expenses, 'exp', projection.map((r) => num(`${fmt(r.expenses)}${k}`)))}
            ${row(t.fin.rowNet, 'net', projection.map((r) => `<span class="${r.net < 0 ? 'neg' : ''}">${num(`${r.net < 0 ? '−' : ''}${fmt(Math.abs(r.net))}${k}`)}</span>`))}
          </tbody>
        </table>
      </div>
      ${buildUp(t)}
      <p class="f-tag rise" ${delay(900)}>${t.fin.footnote}</p>`;
  },
};
