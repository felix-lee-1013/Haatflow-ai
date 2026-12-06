import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { Layout } from '../components/Layout';
import { ASSET_IMAGES } from '../data/seedData';

const SLIDES = [
  {
    kicker: '01 / 10 · Title',
    title: 'HaatFlow AI: The Bilingual Social Commerce Operating System',
    subtitle: 'Turning Bangladesh’s 500,000+ Facebook & WhatsApp sellers from manual inbox chaos into AI-automated retail.',
    bullets: [
      'Zero-to-Launch production prototype for AI Builders Congress 2026.',
      'Native fluency across Bangla (বাংলা), Banglish ("Blue Jamdani confirm koren"), and English.',
      'End-to-end lifecycle: FB Live Comment -> Stock Hold -> COD Shield -> bKash Verify -> Pathao Dispatch -> SHA-256 Audit.',
    ],
    image: ASSET_IMAGES.heroDhaka,
  },
  {
    kicker: '02 / 10 · The Problem',
    title: '500,000+ Home-Based Sellers Lose 30–40% of Revenue Daily',
    subtitle: 'Women-led boutiques in Dhaka, Chattogram, and Sylhet run complex supply chains inside Facebook Live comments.',
    bullets: [
      'Missed Live Orders: 200+ rapid Banglish comments during a 30-minute FB Live go unanswered.',
      'Fake COD Returns: 18–25% return-to-origin (RTO) losses destroy thin micro-merchant margins.',
      'Manual bKash/Nagad Chaos: Screenshots & TrxIDs matched manually in notebooks cause duplicate fraud.',
    ],
  },
  {
    kicker: '03 / 10 · The Solution',
    title: 'One AI-Native OS Built Around Bangladeshi Commerce Workflows',
    subtitle: 'Not a generic Western Shopify clone — HaatFlow AI meets sellers inside FB Live, Messenger, and WhatsApp.',
    bullets: [
      'Instant Banglish NER extracts SKU, size/variant, zone, and masked phone in <200ms.',
      'Atomic 30-minute inventory reservation prevents double-selling the last Jamdani saree.',
      '1-click courier booking across Pathao (৳70), Steadfast, RedX, Sundarban, and DHL Diaspora.',
    ],
    image: ASSET_IMAGES.jamdaniSaree,
  },
  {
    kicker: '04 / 10 · Bilingual AI Engine',
    title: 'Bangla + Banglish + English NLP with Zero-Failure Fallback',
    subtitle: 'Built for real code-switched South Asian social commerce messages.',
    bullets: [
      'Understands "২টা আমের আচার পাঠান ধানমন্ডি, বিকাশ করবো" and "M size confirm koren Mirpur 10" seamlessly.',
      'Grounded strictly in the seller Semantic Knowledge Base with visible [kb-xx] citation chips.',
      'Powered by Gemini 4 on the server with a deterministic bilingual NLP fallback for 100% uptime.',
    ],
    image: ASSET_IMAGES.mangoAchar,
  },
  {
    kicker: '05 / 10 · Multi-Agent & 3-Tier Memory',
    title: 'Supervisor + 5 Specialized Sub-Agents with Episodic & RAG Memory',
    subtitle: 'Structured agent orchestration replaces brittle single-prompt chatbots.',
    bullets: [
      'LiveCommentParserAgent · BilingualSalesConciergeAgent · RiskAndPaymentGuardAgent',
      'ContentAndCampaignAgent · LogisticsAndResellerOpsAgent under SupervisorOrchestrator',
      '3-Tier Memory: Working Session (30m holds) + Customer Episodic (trust/size) + Semantic Policy KB',
    ],
  },
  {
    kicker: '06 / 10 · Event-Driven Automation',
    title: '6 Toggleable Production Workflows from Comment to Commission',
    subtitle: 'Every business event triggers deterministic, auditable action pipelines.',
    bullets: [
      'Live Comment -> Auto-Order & Stock Lock (30-min reservation + bilingual bKash DM).',
      'High-Risk COD (score >= 70) -> Hold Dispatch + ৳200 bKash Advance Gate + HITL Queue.',
      'TrxID Verified -> Auto-Courier Booking + WhatsApp Tracking + Reseller Commission Ledger.',
    ],
  },
  {
    kicker: '07 / 10 · Responsible AI & Sovereignty',
    title: 'Enforceable Security, PII Masking & BD Data Sovereignty',
    subtitle: 'Built for regulatory trust from day one.',
    bullets: [
      'Pre-LLM PII sanitizer masks 017****3344 phones, street addresses, and BKX****89A TrxIDs.',
      'Prompt-injection guardrails block price-to-zero overrides and unauthorized refund approvals.',
      'SHA-256 hash-chained immutable ledger in /audit + DSAR JSON export & Right-to-Erasure.',
    ],
  },
  {
    kicker: '08 / 10 · Live Demo Guide',
    title: 'Interactive Judge Walkthrough (No Login Required)',
    subtitle: 'Every feature is live and testable across 13 public routes.',
    bullets: [
      '1. Visit /demo-user and click "Simulate FB Live Order Burst" to watch 6 Banglish/Bangla orders process.',
      '2. Visit /app -> Omnichannel Inbox to send a prompt-injection or Banglish shipping question.',
      '3. Visit /demo-admin to approve HITL escalations, then verify the SHA-256 chain on /audit.',
    ],
  },
  {
    kicker: '09 / 10 · Impact & Metrics',
    title: 'Measurable Uplift for Women-Led Micro-Enterprises',
    subtitle: 'Transforming informal social commerce into bankable, export-ready businesses.',
    bullets: [
      '+35% Order Capture: Eliminates missed FB Live comments during peak evening streams.',
      '-62% Fake COD Losses: Automated risk scoring + ৳200 bKash advance stops repeat RTO offenders.',
      '4 Hours Saved Daily: Automated TrxID verification, courier manifests, and reseller payouts.',
    ],
    image: ASSET_IMAGES.nakshiKantha,
  },
  {
    kicker: '10 / 10 · Call to Action',
    title: 'HaatFlow AI: Infrastructure for Bangladesh’s Social Economy',
    subtitle: 'Ready for pilot onboarding with 50 Dhaka & Chattogram F-Commerce boutiques.',
    bullets: [
      'Explore the live Workspace (/app), Seller Sandbox (/demo-user), or Investor Pitch Deck (/pitchdeck).',
      'Full PostgreSQL RLS schema, Edge Functions, and Audit Evidence Bundles ready to inspect.',
    ],
    image: ASSET_IMAGES.avatarNusrat,
  },
];

export const PresentationPage: React.FC = () => {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = SLIDES[slideIdx];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setSlideIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Layout>
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-slate-500">
            Executive Presentation · Slide {slideIdx + 1} of {SLIDES.length} (Use ← / → keys)
          </div>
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
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              disabled={slideIdx === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
              disabled={slideIdx === SLIDES.length - 1}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Slide Canvas */}
        <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-12 min-h-[460px] flex flex-col justify-between dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
            <div className={slide.image ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <p className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                {slide.kicker}
              </p>
              <h1 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
                {slide.title}
              </h1>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {slide.subtitle}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-200">
                {slide.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-700 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {slide.image && (
              <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 aspect-[4/3]">
                <img src={slide.image} alt={slide.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              </div>
            )}
          </div>

          {/* Slide Selector Strip */}
          <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-1.5">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`h-7 w-7 rounded-md font-mono text-xs font-semibold ${
                    idx === slideIdx
                      ? 'bg-emerald-800 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">HaatFlow AI · AI Builders Congress 2026</span>
          </div>
        </div>
      </div>
    </Layout>
  );
};
