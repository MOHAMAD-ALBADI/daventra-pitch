/** Every external or internal source the deck relies on. Accessed 13 Dec 2026. */
export interface Source {
  id: string;
  label: { en: string; ar: string };
  note: { en: string; ar: string };
  url?: string;
}

const s = (id: string, en: string, ar: string, noteEn: string, noteAr: string, url?: string): Source => ({
  id,
  label: { en, ar },
  note: { en: noteEn, ar: noteAr },
  url,
});

export const sources: Source[] = [
  s('frontiers', 'Kim & Yang, Frontiers in Artificial Intelligence, 2024', 'Kim & Yang، مجلة Frontiers in Artificial Intelligence، 2024',
    'The paper states that false positives exceed 90% in current screening programmes, citing earlier literature. It is an industry-wide statement, not a figure for NBO or for Oman.',
    'تذكر الدراسة أن التطابقات غير الحقيقية تتجاوز 90% في برامج الفحص الحالية، نقلًا عن أدبيات سابقة. الرقم يخص القطاع عمومًا، وليس البنك الوطني أو عُمان.',
    'https://doi.org/10.3389/frai.2024.1374323'),
  s('architecture', 'DAVENTRA Product Architecture, 2026', 'البنية التقنية لمنتج DAVENTRA، 2026',
    'Internal. Build status as stated by the team: the Screening, Customer and Regulatory agents and integration with bank systems are built, and the orchestrator partly. The public demo shows screening and adjudication. The Verification, Investigation and Reporting agents are the next stage. No agent has been tested inside a bank.',
    'مصدر داخلي. حالة التنفيذ كما يذكرها الفريق: وكلاء الفرز والتواصل والأنظمة والتكامل مع أنظمة البنك مبنية، والمنسّق جزئيًا. يعرض النموذج المنشور الفرز والبتّ في التنبيهات. وكلاء التحقق والتحقيق والتقارير في المرحلة التالية. ولم يُختبر أي وكيل داخل بنك.'),
  s('benchmark', 'DAVENTRA MVP Benchmark, December 2026', 'اختبار النموذج الأولي لـ DAVENTRA، ديسمبر 2026',
    'Internal test on 10,300 synthetic customer records and 5,225 alerts against the real UN and OFAC lists. The 40 true matches were planted in the data. Not results from a bank.',
    'اختبار داخلي على 10,300 سجل عميل تجريبي و5,225 تنبيهًا مقابل قوائم الأمم المتحدة وOFAC الحقيقية. التطابقات الأربعون مزروعة في البيانات. ليست نتائج من بنك.',
    'https://faisal-bice.vercel.app/#evidence'),
  s('mm', 'MarketsandMarkets, AML Market Forecast, 2025', 'MarketsandMarkets، توقعات سوق مكافحة غسل الأموال، 2025',
    'Global AML software market: USD 4.13bn in 2025 to USD 9.38bn in 2030, 17.8% compound annual growth.',
    'السوق العالمي لحلول مكافحة غسل الأموال: من 4.13 مليار دولار في 2025 إلى 9.38 مليار في 2030، بنمو سنوي مركب 17.8%.',
    'https://www.marketsandmarkets.com/PressReleases/anti-money-laundering-solutions.asp'),
  s('cboLists', 'Central Bank of Oman, licensed institutions', 'البنك المركزي العُماني، المؤسسات المرخصة',
    'Public lists read on 13 December 2026: 21 licensed banks (page updated August 2025) and 17 money exchange companies (page updated July 2025).',
    'القوائم المنشورة كما قُرئت يوم 13 ديسمبر 2026: 21 بنكًا مرخصًا (آخر تحديث للصفحة أغسطس 2025) و17 شركة صرافة (آخر تحديث يوليو 2025).',
    'https://cbo.gov.om/pages/licensedbanks.aspx'),
  s('cbo', 'Central Bank of Oman, Annual Report 2025', 'البنك المركزي العُماني، التقرير السنوي 2025',
    'Workers’ remittances of OMR 3.64bn in 2025, as reported by Muscat Daily from the CBO report.',
    'تحويلات العاملين 3.64 مليار ريال في 2025، كما نقلتها Muscat Daily عن تقرير البنك المركزي.',
    'https://www.muscatdaily.com/2026/10/05/remittances-from-oman-rise-3-1-to-ro3-64bn/'),
  s('mozn', 'MOZN FOCAL product pages', 'صفحات منتج MOZN FOCAL',
    'Describes AI alert triage and auto-closure, Arabic-first name matching and API integration. No published description of Arabic decision explanations was found on 13 December 2026.',
    'تصف فرز التنبيهات وإغلاقها آليًا، ومطابقة الأسماء العربية، والربط عبر API. لم نجد يوم 13 ديسمبر 2026 وصفًا منشورًا لتفسير القرارات بالعربية.',
    'https://www.getfocal.ai/products/customer-screening'),
  s('workfusion', 'WorkFusion, AI Agents', 'WorkFusion، وكلاء الذكاء الاصطناعي',
    'AI agents that review and resolve screening alerts alongside existing screening systems. No published description of customer outreach or Arabic explanations was found.',
    'وكلاء يراجعون تنبيهات الفحص ويبتّون فيها إلى جانب أنظمة الفحص القائمة. لم نجد وصفًا منشورًا للتواصل مع العملاء أو التفسير بالعربية.',
    'https://www.workfusion.com/'),
  s('silenteight', 'Silent Eight', 'Silent Eight',
    'Iris resolves alerts with plain-language reasoning and integrates with existing infrastructure. No published description of customer outreach or Arabic explanations was found.',
    'تبتّ منصة Iris في التنبيهات مع بيان السبب وتتكامل مع البنية القائمة. لم نجد وصفًا منشورًا للتواصل مع العملاء أو التفسير بالعربية.',
    'https://www.silenteight.com/what-we-offer'),
  s('bmc', 'DAVENTRA Business Model & Financial Assumptions, December 2026', 'نموذج العمل والافتراضات المالية لـ DAVENTRA، ديسمبر 2026',
    'Prices are proposals, not signed contracts. Costs are planning assumptions.',
    'الأسعار مقترحة وليست عقودًا موقعة، والتكاليف افتراضات تخطيطية.'),
  s('scenario', 'DAVENTRA growth scenario, December 2026', 'سيناريو النمو لـ DAVENTRA، ديسمبر 2026',
    'Projections from assumed customer numbers, proposed prices and planned costs for Oman and the GCC. Not results. Funding beyond the pilot would be needed.',
    'توقعات مبنية على أعداد عملاء مفترضة وأسعار مقترحة وتكاليف مخططة لعُمان والخليج. ليست نتائج فعلية، وتحتاج إلى تمويل يتجاوز التجربة.'),
  s('tax', 'Oman Tax Authority, tax rates', 'جهاز الضرائب العُماني، النسب الضريبية',
    'Corporate income tax is 15% of taxable income.', 'ضريبة دخل الشركات 15% من الدخل الخاضع للضريبة.',
    'https://tms.taxoman.gov.om/portal/tax-rate'),
  s('aws', 'WorkFusion AWS Marketplace listing', 'قائمة WorkFusion في سوق AWS',
    'Name sanction screening, 12-month list prices: 50k alerts USD 32,500; 250k USD 154,500; 500k USD 292,500. Before discounts.',
    'أسعار فحص الأسماء لمدة 12 شهرًا: 50 ألف تنبيه بـ32,500 دولار، و250 ألفًا بـ154,500، و500 ألف بـ292,500. قبل الخصومات.',
    'https://aws.amazon.com/marketplace/pp/prodview-mxvq56oe67oii'),
  s('team', 'DAVENTRA founding team, 2026', 'الفريق المؤسس لـ DAVENTRA، 2026', 'Internal.', 'مصدر داخلي.'),
  s('budget', 'DAVENTRA proposed 90-day pilot budget, December 2026', 'ميزانية التجربة المقترحة (90 يومًا)، ديسمبر 2026',
    'Proposed budget for the pilot only. NBO has not approved a pilot or funding.',
    'ميزانية مقترحة للتجربة فقط. لم يوافق البنك الوطني على تجربة أو تمويل.'),
];

export const sourceById = (id: string) => sources.find((x) => x.id === id)!;
