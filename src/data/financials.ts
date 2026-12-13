/**
 * Single source of truth for every figure shown in the deck (both languages).
 * Money is in OMR unless the name says otherwise. Derived values are computed,
 * never typed twice.
 */

export const USD_PER_OMR = 2.6008;

export const problem = { falsePositivePct: 90 };

export const demo = {
  url: 'https://faisal-bice.vercel.app/',
  appUrl: 'https://faisal-bice.vercel.app/app?tour=1',
  alertReductionPct: 82.5,
  trueFound: 40,
  trueTotal: 40,
  customers: 10_300,
  alerts: 5_225,
};

export const market = {
  globalFromUsdBn: 4.13,
  globalFromYear: 2025,
  globalToUsdBn: 9.38,
  globalToYear: 2030,
  cagrPct: 17.8,
  remittancesOmrBn: 3.64,
  remittancesYear: 2025,
  /** Central Bank of Oman public lists, read 13 Dec 2026. */
  banks: 21,
  exchangeHouses: 17,
};

/** Proposed annual licences. The package includes its alert volume. */
export const tiers = [
  { id: 'exchange', alerts: 50_000, price: 12_000, setup: 5_000, qaWeight: 1 },
  { id: 'medium', alerts: 250_000, price: 48_000, setup: 12_000, qaWeight: 1 },
  { id: 'large', alerts: 500_000, price: 90_000, setup: 18_000, qaWeight: 2 },
] as const;
export type TierId = (typeof tiers)[number]['id'];

export const fees = { setupMin: 5_000, setupMax: 18_000, pilot: 3_000 };
export const TAX_RATE = 0.15;

/** Annualised contract equivalents per year, and Year 1 paid pilots. */
export const customers: Record<TierId, number[]> = {
  exchange: [0, 3, 5, 7, 8],
  medium: [0, 1, 3, 6, 10],
  large: [0, 0, 1, 3, 5],
};
export const paidPilots = [2, 0, 0, 0, 0];

export const deliveryKeys = ['ai', 'hosting', 'support', 'integration'] as const;
export const operatingKeys = ['payroll', 'sales', 'security', 'admin'] as const;
export type CostKey = (typeof deliveryKeys)[number] | (typeof operatingKeys)[number];

/** Planned costs before tax, Years 1 to 5. Year 1 contains the 15,000 pilot budget. */
export const costPlan: Record<CostKey, number[]> = {
  ai: [900, 3_700, 13_100, 28_500, 45_600],
  hosting: [3_100, 8_000, 22_000, 40_000, 60_700],
  support: [0, 10_000, 38_000, 85_000, 134_400],
  integration: [0, 9_000, 24_900, 45_700, 67_100],
  payroll: [14_000, 45_000, 75_000, 110_000, 150_000],
  sales: [2_000, 8_000, 17_000, 26_000, 35_000],
  security: [7_000, 6_000, 12_000, 19_000, 25_000],
  admin: [3_000, 3_300, 6_000, 9_000, 10_000],
};

const total = (values: number[]) => values.reduce((a, b) => a + b, 0);

export const years = [0, 1, 2, 3, 4].map((i) => {
  const contracts = total(tiers.map((t) => customers[t.id][i]));
  const revenue = total(tiers.map((t) => customers[t.id][i] * t.price)) + paidPilots[i] * fees.pilot;
  const delivery = total(deliveryKeys.map((k) => costPlan[k][i]));
  const operating = total(operatingKeys.map((k) => costPlan[k][i]));
  const gross = revenue - delivery;
  const beforeTax = gross - operating;
  const tax = Math.round(Math.max(0, beforeTax) * TAX_RATE);
  const net = beforeTax - tax;
  return {
    year: i + 1, contracts, revenue, delivery, operating, gross, beforeTax, tax, net,
    expenses: delivery + operating + tax,
    grossMarginPct: (gross / revenue) * 100,
    netMarginPct: (net / revenue) * 100,
  };
});

/** The same years in OMR thousands, as charted. */
export const projection = years.map((y) => ({
  year: y.year,
  revenue: Math.round(y.revenue / 1000),
  expenses: Math.round(y.expenses / 1000),
  net: Math.round(y.net / 1000),
}));

export const y5 = years[4];
export const firstProfitableYear = years.find((y) => y.net > 0)!.year;
export const earlyLosses = -total(years.filter((y) => y.net < 0).map((y) => y.net));

/**
 * What it costs to serve one package, from the Year 5 cost plan: AI and data by
 * alert volume, hosting per customer, support by workload, integration by setup size.
 */
export const unitEconomics = (() => {
  const count = (id: TierId) => customers[id][4];
  const allAlerts = total(tiers.map((t) => count(t.id) * t.alerts));
  const aiPerAlert = costPlan.ai[4] / allAlerts;
  const hostingEach = costPlan.hosting[4] / y5.contracts;
  const supportUnit = costPlan.support[4] / total(tiers.map((t) => count(t.id) * t.qaWeight));
  const integrationUnit = costPlan.integration[4] / total(tiers.map((t) => count(t.id) * t.setup));
  return tiers.map((t) => {
    const technical = aiPerAlert * t.alerts + hostingEach;
    const delivery = technical + supportUnit * t.qaWeight + integrationUnit * t.setup;
    return {
      id: t.id,
      price: t.price,
      alerts: t.alerts,
      revenuePerAlert: t.price / t.alerts,
      technicalPerAlert: technical / t.alerts,
      deliveryPerAlert: delivery / t.alerts,
      delivery,
      grossMarginPct: ((t.price - delivery) / t.price) * 100,
    };
  });
})();
export const aiCostPerAlert = costPlan.ai[4] / total(tiers.map((t) => customers[t.id][4] * t.alerts));

/** WorkFusion "Evelyn" name screening, AWS Marketplace list prices (USD, 12 months), read 13 Dec 2026. */
export const workfusion: Record<TierId, number> = { exchange: 32_500, medium: 154_500, large: 292_500 };

export const ask = {
  total: 15_000,
  days: 90,
  items: [
    { id: 'engineering', amount: 6_000 },
    { id: 'security', amount: 4_000 },
    { id: 'infrastructure', amount: 1_500 },
    { id: 'legal', amount: 1_500 },
    { id: 'contingency', amount: 2_000 },
  ] as const,
};
