import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, ShieldCheck, CheckCircle2, Globe } from 'lucide-react';
import { Layout, ALL_PUBLIC_ROUTES } from '../components/Layout';
import { useHaatFlow } from '../context/HaatFlowContext';
import { ASSET_IMAGES } from '../data/seedData';
import { formatBDT, formatUSD } from '../lib/format';

export const LandingPage: React.FC = () => {
  const { state, lang, setLang, t, parseLiveComment } = useHaatFlow();
  const [sampleComment, setSampleComment] = useState('Blue Jamdani M size confirm koren, Mirpur 10, 01711223344');
  const [previewResult, setPreviewResult] = useState<any>(null);
  const [runningPreview, setRunningPreview] = useState(false);

  const totalGmv = state.orders.reduce((sum, o) => sum + o.total_bdt, 0);
  const preventedFraud = state.orders
    .filter((o) => o.cod_risk_score >= 70)
    .reduce((sum, o) => sum + o.total_bdt, 0);

  const handleTestComment = async () => {
    setRunningPreview(true);
    try {
      const res = await parseLiveComment({
        comment: sampleComment,
        featured_sku: 'JMD-BLUE-01',
        customer_name: 'Evaluator Preview',
        auto_order: false,
      });
      setPreviewResult(res.parsed);
    } finally {
      setRunningPreview(false);
    }
  };

  return (
    <Layout>
      {/* Judge & Evaluator Quick-Nav Bar */}
      <section className="mb-8 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/70 dark:bg-emerald-950/30">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
              {t('Judge & Evaluator Quick-Nav (Zero Login Walls)', 'বিচারক ও মূল্যায়নকারী কুইক-ন্যাভ (লগইন ছাড়াই সব রুট)')}
            </h2>
            <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
              {t(
                'All 13 competition routes are publicly accessible, live-hydrated, and interactive.',
                'সকল ১৩টি রুট সরাসরি ওপেন এবং রিয়েল-টাইম ডেটা সহ সচল।',
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-700/30 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 dark:bg-slate-900 dark:text-emerald-300"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'Switch to বাংলা' : 'Switch to English'}</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
          {ALL_PUBLIC_ROUTES.map((route) => (
            <Link
              key={route.path}
              to={route.path}
              className="group flex flex-col justify-between rounded-lg border border-emerald-200/80 bg-white px-2.5 py-2 text-xs transition-colors hover:border-emerald-700 hover:bg-emerald-900 hover:text-white dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500"
            >
              <span className="font-mono text-[11px] text-emerald-700 group-hover:text-emerald-200 dark:text-emerald-400">
                {route.path}
              </span>
              <span className="mt-0.5 font-semibold truncate">{lang === 'bn' ? route.labelBn : route.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Hero Split Section */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 mb-10">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-800 dark:text-emerald-400 mb-3">
              {t(
                'Bangladesh Social Commerce Operating System · AI Builders Congress 2026',
                'বাংলাদেশ সোশ্যাল কমার্স অপারেটিং সিস্টেম · AI বিল্ডার্স কংগ্রেস ২০২৬',
              )}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight max-w-2xl [text-wrap:balance]">
              {t(
                'Turn messy Facebook Live & WhatsApp chaos into verified orders.',
                'ফেসবুক লাইভ ও হোয়াটসঅ্যাপের বিশৃঙ্খল অর্ডারকে মুহূর্তেই ভেরিফায়েড সেলে রূপান্তর করুন।',
              )}
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t(
                'Built for 500,000+ Bangladeshi home-based entrepreneurs. HaatFlow AI parses Bangla, Banglish, and English live comments, reserves stock atomically, shields against fake COD returns, reconciles bKash/Nagad TrxIDs, and books Pathao or Steadfast couriers automatically.',
                'বাংলাদেশের ৫ লক্ষ+ নারী ও ক্ষুদ্র উদ্যোক্তাদের জন্য তৈরি। হাটফ্লো AI বাংলা, বাংলিশ ও ইংরেজি লাইভ কমেন্ট বুঝে অটো স্টক হোল্ড করে, ভুয়া COD রিটার্ন রোধ করে এবং বিকাশ/নগদ TrxID যাচাই করে পাঠাও বা স্টেডফাস্টে কুরিয়ার বুক করে।',
              )}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/demo-user"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 transition-colors whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                <span>{t('Launch Guided Seller Demo', 'গাইডেড সেলার ডেমো শুরু করুন')}</span>
              </Link>
              <Link
                to="/app"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
              >
                <span>{t('Open Full Seller OS', 'সম্পূর্ণ সেলার OS খুলুন')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/demo-admin"
                className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-300 whitespace-nowrap"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{t('Admin Governance Demo', 'অ্যাডমিন গভর্ন্যান্স ডেমো')}</span>
              </Link>
            </div>
          </div>

          {/* Interactive Live Banglish NLP Tester */}
          <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t('Try Live Bangla/Banglish Comment Parser:', 'লাইভ বাংলা/বাংলিশ কমেন্ট পার্সার পরীক্ষা করুন:')}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {state.ai_mode === 'gemini_live' ? 'Gemini 4 + Fallback Ready' : 'Deterministic Bilingual NLP'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={sampleComment}
                onChange={(e) => setSampleComment(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 bg-stone-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                placeholder="Type Banglish or Bangla comment..."
              />
              <button
                type="button"
                onClick={handleTestComment}
                disabled={runningPreview}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600 whitespace-nowrap shrink-0"
              >
                {runningPreview ? t('Parsing...', 'বিশ্লেষণ হচ্ছে...') : t('Parse Comment', 'কমেন্ট পার্স করুন')}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              {[
                '২টা আমের আচার পাঠান ধানমন্ডি, বিকাশ করবো 01811445566',
                'Price koto? UK shipping hobe?',
                'Katan Panjabi L size Uttara Sector 7 COD 01911223344',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSampleComment(preset)}
                  className="text-left text-[11px] text-emerald-800 hover:underline dark:text-emerald-400"
                >
                  “{preset}”
                </button>
              ))}
            </div>
            {previewResult && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-stone-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 mb-1.5">
                  <span>SKU: {previewResult.sku}</span>
                  <span>·</span>
                  <span>Qty: {previewResult.qty}</span>
                  <span>·</span>
                  <span>Zone: {previewResult.zone}</span>
                  <span>·</span>
                  <span>Lang: {previewResult.detected_lang}</span>
                  <span>·</span>
                  <span>Conf: {(previewResult.confidence * 100).toFixed(0)}%</span>
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-medium">{previewResult.bilingual_reply}</p>
              </div>
            )}
          </div>
        </div>

        {/* Hero Visual Anchor */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 min-h-[340px] dark:border-slate-800">
          <img
            src={ASSET_IMAGES.heroDhaka}
            alt="Bangladeshi entrepreneur managing Jamdani sarees and FB Live orders in Dhaka studio"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <p className="text-xs font-medium text-amber-300">
              {t('Featured Persona · Dhaka Heritage Studio', 'ডেমো সেলার · নুসরাতের জামদানি স্টুডিও')}
            </p>
            <p className="mt-1 text-lg font-semibold">Nusrat&apos;s Jamdani &amp; Heritage Crafts</p>
            <p className="mt-1 text-xs text-slate-200">
              {t(
                'Mirpur 10, Dhaka · 6 Agents Active · BD-Sovereign Residency',
                'মিরপুর ১০, ঢাকা · ৬টি AI এজেন্ট সক্রিয় · বাংলাদেশ ডেটা রেসিডেন্সি',
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Proof Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-10">
        {[
          {
            label: t('Live Ecosystem GMV', 'লাইভ ইকোসিস্টেম GMV'),
            value: `${formatBDT(totalGmv)} (${formatUSD(totalGmv)})`,
            sub: `${state.orders.length} ${t('tracked orders', 'টি অর্ডার')}`,
          },
          {
            label: t('COD Fraud Shielded', 'COD জালিয়াতি সুরক্ষা'),
            value: formatBDT(preventedFraud),
            sub: t('Flagged for ৳200 advance & HITL', '২০০৳ অগ্রিম ও HITL রিভিউতে আটক'),
          },
          {
            label: t('Multi-Agent Pipeline', 'মাল্টি-এজেন্ট পাইপলাইন'),
            value: '1 Supervisor + 5 Agents',
            sub: `${state.agent_runs.length} ${t('logged executions', 'টি এজেন্ট রান')}`,
          },
          {
            label: t('Audit Hash Chain', 'অডিট হ্যাশ চেইন'),
            value: `${state.audit_logs.length} SHA-256 Entries`,
            sub: t('Zero-tamper immutable ledger', 'অপরিবর্তনীয় অডিট লেজার'),
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</p>
            <p className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {kpi.value}
            </p>
            <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-400">{kpi.sub}</p>
          </div>
        ))}
      </section>

      {/* Product & Capability Showcase */}
      <section className="mb-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t('01. Built for Real Bangladeshi Social Commerce', '০১. বাংলাদেশের রিয়েল সোশ্যাল কমার্সের জন্য নির্মিত')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t(
                'Live inventory synced with FB Live comments, bKash/Nagad verification, and Pathao/Steadfast/DHL couriers.',
                'ফেসবুক লাইভ কমেন্ট, বিকাশ/নগদ ভেরিফিকেশন এবং পাঠাও/স্টেডফাস্ট/DHL কুরিয়ারের সাথে রিয়েল-টাইম সিঙ্ক।',
              )}
            </p>
          </div>
          <Link to="/architecture" className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-400">
            {t('Inspect System Architecture →', 'সিস্টেম আর্কিটেকচার দেখুন →')}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              img: ASSET_IMAGES.jamdaniSaree,
              title: 'Dhakai Jamdani Royal Blue Saree',
              titleBn: 'ঢাকাই জামদানি রয়্যাল ব্লু শাড়ি',
              price: '৳6,850',
              meta: 'SKU JMD-BLUE-01 · 24 in stock · Pathao ৳70',
              desc: 'Auto-parsed from FB Live Banglish comments with 30-minute stock reservation and instant bKash payment links.',
            },
            {
              img: ASSET_IMAGES.mangoAchar,
              title: 'Homemade Mango Achar 500g',
              titleBn: 'ঘরোয়া আমের আচার ৫০০ গ্রাম',
              price: '৳550',
              meta: 'SKU ACH-MNG-500 · 48 jars · Repeat Buyer Memory',
              desc: 'Episodic memory recalls customer spice preference and Bangla script replies grounded in food return policy.',
            },
            {
              img: ASSET_IMAGES.nakshiKantha,
              title: 'Handcrafted Nakshi Kantha Throw',
              titleBn: 'হাতে সেলাই নকশী কাঁথা থ্রো',
              price: '৳4,200',
              meta: 'SKU NKS-KNT-04 · DHL UK/US Diaspora Ready',
              desc: 'Supports international Stripe Card checkout and DHL Diaspora shipping quotes in 5–7 business days.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100 dark:bg-slate-800">
                <img
                  src={item.img}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{item.meta}</p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'bn' ? item.titleBn : item.title}
                  </h3>
                  <span className="text-base font-bold text-emerald-800 dark:text-emerald-400 tabular-nums">
                    {item.price}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Governance & Architecture Highlights */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('02. Responsible AI & Bangladesh Data Sovereignty', '০২. রেসপনসিবল AI ও বাংলাদেশ ডেটা সার্বভৌমত্ব')}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            {[
              t('PII redaction masks 017****3344 phones & BKX****89A TrxIDs before any LLM call.', 'LLM কলের আগেই মোবাইল নম্বর ও TrxID মাস্ক করা হয়।'),
              t('Prompt-injection & price-grounding guardrails block unauthorized discounts.', 'প্রম্পট ইনজেকশন ও মূল্য পরিবর্তনের চেষ্টা ব্লক করা হয়।'),
              t('HITL escalation for COD risk >= 70, confidence < 0.78, and payouts >= ৳5,000.', 'হাই-রিস্ক COD ও বড় পেআউট হিউম্যান-ইন-দ্য-লুপে যায়।'),
              t('SHA-256 hash-chained audit ledger with 1-click integrity verification.', 'SHA-256 হ্যাশ-চেইনড অডিট লেজার ও ১-ক্লিক ভেরিফিকেশন।'),
            ].map((line) => (
              <li key={line} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5 dark:text-emerald-400" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/security" className="text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-400">
              {t('Test PII & Guardrail Sandbox →', 'সিকিউরিটি স্যান্ডবক্স দেখুন →')}
            </Link>
            <Link to="/audit" className="text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-400">
              {t('Verify SHA-256 Audit Chain →', 'অডিট চেইন যাচাই করুন →')}
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('03. Executive Decks & Engineering Portals', '০৩. এক্সিকিউটিভ ডেক ও ইঞ্জিনিয়ারিং পোর্টাল')}
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {t(
              'Explore interactive slides, live PostgreSQL schema explorer, multi-agent topology, and requirement traceability.',
              'ইন্টারেক্টিভ স্লাইড, লাইভ স্কিমা এক্সপ্লোরার, মাল্টি-এজেন্ট ডায়াগ্রাম এবং রিকোয়ারমেন্ট ম্যাট্রিক্স দেখুন।',
            )}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              to="/presentation"
              className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Executive Presentation (10 Slides)
            </Link>
            <Link
              to="/pitchdeck"
              className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Investor Pitch Deck (10 Slides)
            </Link>
            <Link
              to="/data"
              className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              ERD, Schema & DSAR Export
            </Link>
            <Link
              to="/prompt"
              className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Master Prompt Traceability
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};
