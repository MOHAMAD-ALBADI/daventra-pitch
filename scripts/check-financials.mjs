// Re-derives every financial figure the deck shows and fails on any mismatch with the approved plan.
import { createServer } from 'vite';
import assert from 'node:assert/strict';

const server = await createServer({ configFile: false, logLevel: 'silent', server: { middlewareMode: true } });
const f = await server.ssrLoadModule('/src/data/financials.ts');
const eq = (a, b, m) => assert.equal(a, b, `${m}: ${a} !== ${b}`);
const one = (v) => Number(v.toFixed(1));

assert.deepEqual(f.projection.map((r) => r.revenue), [6, 84, 294, 642, 1026]);
assert.deepEqual(f.projection.map((r) => r.expenses), [30, 93, 221, 405, 603]);
assert.deepEqual(f.projection.map((r) => r.net), [-24, -9, 73, 237, 423]);
for (const r of f.projection) eq(r.revenue - r.expenses, r.net, `year ${r.year} table adds up`);
assert.deepEqual(f.years.map((y) => y.contracts), [0, 4, 9, 16, 23]);
eq(f.years[0].revenue, 2 * f.fees.pilot, 'year 1 is two paid pilots');
eq(f.years[0].expenses, 30_000, 'year 1 expenses');
assert.ok(f.years[0].expenses >= f.ask.total, 'pilot budget sits inside year 1');

eq(f.y5.revenue, 1_026_000, 'Y5 revenue');
assert.deepEqual(f.tiers.map((t) => f.customers[t.id][4] * t.price), [96_000, 480_000, 450_000]);
eq(f.y5.delivery, 307_800, 'direct delivery cost');
eq(f.y5.gross, 718_200, 'gross profit');
eq(one(f.y5.grossMarginPct), 70, 'gross margin');
eq(f.y5.operating, 220_000, 'operating expenses and depreciation');
eq(f.y5.beforeTax, 498_200, 'profit before tax');
eq(f.y5.tax, 74_730, 'tax');
eq(f.y5.expenses, 602_530, 'total expenses');
eq(f.y5.net, 423_470, 'net profit');
eq(one(f.y5.netMarginPct), 41.3, 'net margin');
eq(f.firstProfitableYear, 3, 'first profitable year');
eq(f.earlyLosses, 33_000, 'years 1-2 losses');

assert.deepEqual(f.unitEconomics.map((u) => Number(u.revenuePerAlert.toFixed(3))), [0.24, 0.192, 0.18]);
eq(Math.round(f.tiers.reduce((a, t, i) => a + f.customers[t.id][4] * f.unitEconomics[i].delivery, 0)), 307_800, 'unit costs roll up to Y5 delivery');
eq(f.ask.items.reduce((a, i) => a + i.amount, 0), f.ask.total, 'ask items add up');
const growth = (f.market.globalToUsdBn / f.market.globalFromUsdBn) ** (1 / (f.market.globalToYear - f.market.globalFromYear)) - 1;
assert.ok(Math.abs(growth * 100 - f.market.cagrPct) < 0.2, 'CAGR matches endpoints');
for (const [id, omr] of [['exchange', 12_500], ['medium', 59_400], ['large', 112_500]])
  assert.ok(Math.abs(f.workfusion[id] / f.USD_PER_OMR - omr) < 100, 'WorkFusion conversion');

console.log('All financial checks passed.');
for (const u of f.unitEconomics) console.log(`  ${u.id}: technical ${u.technicalPerAlert.toFixed(4)}, delivery ${u.deliveryPerAlert.toFixed(4)} OMR/alert, gross margin ${u.grossMarginPct.toFixed(1)}%`);
await server.close();
