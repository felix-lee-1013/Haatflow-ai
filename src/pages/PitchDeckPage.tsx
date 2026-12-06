import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';
import { Layout } from '../components/Layout';

const TAM_DATA = [
  { segment: 'TAM (BD Social Commerce)', usdM: 1500, bdtCr: 18000 },
  { segment: 'SAM (Active FB/WA Boutiques)', usdM: 420, bdtCr: 5040 },
  { segment: 'SOM (3-Yr Target 50K Sellers)', usdM: 48, bdtCr: 576 },
];

const ARR_TRAJECTORY = [
  { quarter: 'Q1', arrUsdK: 45, sellers: 250 },
  { quarter: 'Q2', arrUsdK: 130, sellers: 850 },
  { quarter: 'Q3', arrUsdK: 310, sellers: 2100 },
  { quarter: 'Q4', arrUsdK: 640, sellers: 4500 },
  { quarter: 'Q6', arrUsdK: 1450, sellers: 10500 },
];

const PITCH_SLIDES = [
  {
    kicker: '01 / 10 · Market Opportunity',
    title: '$1.5B+ Bangladesh Social Commerce Economy Operating on Notebooks',
    subtitle: '500,000+ Facebook & WhatsApp micro-merchants transact ৳18,000+ Crore annually without AI operations software.',
    chartType: 'tam' as const,
    points: [
      'TAM: $1.5B (৳18,000 Cr) annual F-Commerce GMV across Dhaka, Chattogram, Sylhet & Diaspora.',
      'SAM: $420M across 140,000+ high-frequency FB Live boutiques & food/craft sellers.',
      'SOM: $48M SaaS + fintech/logistics take-rate across 50,000 paid merchants by Year 3.',
    ],
  },
  {
    kicker: '02 / 10 · Problem-Solution Fit',
    title: 'Solving the 4 Profit Killers of Bangladeshi F-Commerce',
    subtitle: 'Every feature maps directly to lost Taka recovered.',
    points: [
      'Missed Live Comments (-30% conversion) -> Instant Banglish LiveCommentParserAgent + 30m stock lock.',
      'Fake COD Returns (18–25% RTO) -> RiskAndPaymentGuardAgent + automated ৳200 bKash advance gate.',
      'bKash/Nagad TrxID Fraud -> Instant TrxID duplicate detection & payment reconciliation.',
      'Courier & Reseller Chaos -> 1-click Pathao/Steadfast/RedX/DHL booking + tiered commission ledger.',
    ],
  },
  {
    kicker: '03 / 10 · Product & AI Moat',
    title: 'Deep Domain Moat: Banglish NLP + COD Risk Graph + Sovereign Audit',
    subtitle: 'Generic global e-commerce tools fail completely on code-switched Bangla social chat.',
    points: [
      'Proprietary Bangla/Banglish entity extraction ("2ta achar Dhanmondi bikash korbo").',
      'Cross-seller episodic COD trust graph reduces return-to-origin risk by 62%.',
      'Strict KB-grounded RAG + PII masking + SHA-256 audit chain satisfies enterprise compliance.',
    ],
  },
  {
    kicker: '04 / 10 · Traction & Demo Benchmarks',
    title: 'Validated Across Live Studio, Inbox, Courier & Reseller Workflows',
    subtitle: 'Full-stack prototype verified with realistic Dhaka/Chattogram/Sylhet/London datasets.',
    chartType: 'arr' as const,
    points: [
      '168ms average agent latency across Supervisor + 5 sub-agents.',
      '96% simulated delivery success rate when Smart COD ৳200 advance shield is active.',
      '20% Gold Reseller tier attribution synced with weekly Thursday bKash payouts.',
    ],
  },
  {
    kicker: '05 / 10 · Business Model',
    title: 'Multi-Layered SaaS + Embedded Payment & Logistics Revenue',
    subtitle: 'Accessible BDT pricing designed for micro-entrepreneurs.',
    points: [
      'Starter (Free): Up to 50 orders/mo, basic FB Live comment parser & manual courier.',
      'Growth (৳999 / ~$8.30/mo): Unlimited Live Studio, Smart COD Shield, WhatsApp Concierge.',
      'Pro Studio (৳3,999 / ~$33/mo): Reseller network, multi-branch inventory, DHL Diaspora.',
      'Take-Rate: ৳5/parcel courier orchestration micro-fee + 0.4% verified digital payment reconciliation.',
    ],
  },
  {
    kicker: '06 / 10 · Unit Economics (BDT & USD)',
    title: '11.4x LTV:CAC with < 2.1 Month Payback Period',
    subtitle: 'Low-CAC community distribution through women entrepreneur networks.',
    points: [
      'Blended ARPU: ৳2,150 / mo ($17.90/mo) across SaaS + courier micro-fees.',
      'Gross Margin: 84% (deterministic NLP reduces LLM token cost by 70%).',
      'CAC: ৳4,200 ($35) via reseller referrals & F-Commerce seller guilds -> LTV: ৳48,000 ($400).',
    ],
  },
  {
    kicker: '07 / 10 · Go-To-Market Strategy',
    title: 'Bottom-Up Viral Loop via Resellers & FB Live Watermarks',
    subtitle: 'Every HaatFlow seller brings 5–15 micro-resellers into the ecosystem.',
    points: [
      'Phase 1: Partner with 50 flagship Dhaka Jamdani, modest wear & artisanal food studios.',
      'Phase 2: Reseller-led expansion — each Gold reseller activates their own WhatsApp storefront.',
      'Phase 3: Courier & MFS co-marketing with Pathao, Steadfast, bKash, and Nagad merchant teams.',
    ],
  },
  {
    kicker: '08 / 10 · Competitive Matrix',
    title: 'Why Global Tools & Local POS Apps Cannot Compete',
    subtitle: 'HaatFlow AI owns the bilingual AI + Live Commerce + COD Fraud intersection.',
    points: [
      'Shopify / WooCommerce: English-first, requires credit card, ignores FB Live Banglish chat.',
      'Local Accounting Apps: Static ledgers only — no AI comment parsing or COD risk shield.',
      'HaatFlow AI: Bilingual Live Studio + Multi-Agent RAG + bKash TrxID + Courier + SHA-256 Audit.',
    ],
  },
  {
    kicker: '09 / 10 · 18-Month Roadmap',
    title: 'From Dhaka Pilot to Regional South Asian & Diaspora Hub',
    subtitle: 'Disciplined execution milestones.',
    points: [
      'Months 1–4: Meta Webhook & Official WhatsApp Business API certification + 250 Dhaka sellers.',
      'Months 5–9: Live Pathao/Steadfast/RedX API auto-booking + automated bKash merchant webhooks.',
      'Months 10–18: Cross-border UK/US/UAE diaspora checkout + embedded working-capital scoring.',
    ],
  },
  {
    kicker: '10 / 10 · Vision & Ask',
    title: 'Digitizing Half a Million Entrepreneurs with Trustworthy AI',
    subtitle: 'Raising $350K Pre-Seed to scale engineering, courier APIs, and Dhaka seller onboarding.',
    points: [
      'Use of Funds: 45% Bilingual AI & Courier Integrations · 35% Seller Growth · 20% Compliance & Infra.',
      'Goal: 4,500 active paying merchants & $640K ARR within 12 months.',
    ],
  },
];

export const PitchDeckPage: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const slide = PITCH_SLIDES[idx];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(PITCH_SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono text-slate-500">
            Investor Pitch Deck · Slide {idx + 1} of {PITCH_SLIDES.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => Math.min(PITCH_SLIDES.length - 1, i + 1))}
              disabled={idx === PITCH_SLIDES.length - 1}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10 min-h-[470px] flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
            <div className={slide.chartType ? 'lg:col-span-6' : 'lg:col-span-12'}>
              <p className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-400">{slide.kicker}</p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
                {slide.title}
              </h1>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{slide.subtitle}</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                {slide.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-600 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {slide.chartType === 'tam' && (
              <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-stone-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-xs font-bold mb-3">Bangladesh Social Commerce TAM / SAM / SOM ($M USD)</p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={TAM_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="segment" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="usdM" fill="#065F46" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {slide.chartType === 'arr' && (
              <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-stone-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-xs font-bold mb-3">Projected ARR ($K USD) &amp; Merchant Growth</p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={ARR_TRAJECTORY}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="quarter" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="arrUsdK" stroke="#D97706" fill="#D97706" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-1.5">
              {PITCH_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`h-7 w-7 rounded-md font-mono text-xs font-semibold ${
                    i === idx
                      ? 'bg-amber-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">HaatFlow AI · Investor Deck</span>
          </div>
        </div>
      </div>
    </Layout>
  );
};
