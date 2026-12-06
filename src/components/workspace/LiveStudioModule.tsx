import React, { useState } from 'react';
import { Play, Send, Users, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { ASSET_IMAGES } from '../../data/seedData';
import { formatBDT } from '../../lib/format';

interface LiveCommentLog {
  id: string;
  author: string;
  raw: string;
  parsed?: any;
  orderId?: string;
  riskScore?: number;
  error?: string;
}

const BURST_COMMENTS = [
  {
    author: 'Samira Karim',
    comment: 'Blue Jamdani M size confirm koren, Mirpur 10, 01711223344',
  },
  {
    author: 'Tahmina Hoque',
    comment: '২টা আমের আচার পাঠান ধানমন্ডি, বিকাশ করবো 01811445566',
  },
  {
    author: 'Nadia Islam (UK)',
    comment: 'Price koto? UK shipping hobe? Nakshi Kantha 1ta nibo',
  },
  {
    author: 'Rashedul Hasan',
    comment: 'Katan Panjabi L size Uttara Sector 7 Nagad e pay korbo 01911223344',
  },
  {
    author: 'Kamrul Mia (High Risk)',
    comment: 'Emerald Jamdani ta Gazipur full COD te pathan 01511000911',
  },
  {
    author: 'Sadia Afrin',
    comment: 'Eta ki green naki blue? 2ta nile kom hobe?',
  },
];

export const LiveStudioModule: React.FC = () => {
  const { state, t, parseLiveComment, pushToast } = useHaatFlow();
  const [featuredSku, setFeaturedSku] = useState('JMD-BLUE-01');
  const [customComment, setCustomComment] = useState('');
  const [viewerCount, setViewerCount] = useState(418);
  const [bursting, setBursting] = useState(false);
  const [feed, setFeed] = useState<LiveCommentLog[]>([
    {
      id: 'seed-c-1',
      author: 'Farzana Yasmin',
      raw: 'Blue Jamdani ta khub sundor apu! Banani te ajke pathano jabe? 01811555539',
      parsed: {
        sku: 'JMD-BLUE-01',
        qty: 1,
        zone: 'Banani, Dhaka',
        detected_lang: 'Banglish',
        confidence: 0.95,
        bilingual_reply:
          'Assalamu Alaikum apu! Banani delivery ৳70 via Pathao. 1x Royal Blue Jamdani ৳6,920 30-min hold kora hoyeche!',
      },
      orderId: 'HF-1048',
      riskScore: 8,
    },
  ]);

  const featuredProduct = state.products.find((p) => p.sku === featuredSku) ?? state.products[0];

  const processComment = async (author: string, comment: string) => {
    const res = await parseLiveComment({
      comment,
      featured_sku: featuredSku,
      customer_name: author,
      auto_order: true,
    });
    const logItem: LiveCommentLog = {
      id: `lc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      author,
      raw: comment,
      parsed: res.parsed,
      orderId: res.order?.id,
      riskScore: res.order?.cod_risk_score,
      error: res.error,
    };
    setFeed((prev) => [logItem, ...prev]);
    setViewerCount((v) => v + Math.floor(Math.random() * 14));
  };

  const handleSimulateBurst = async () => {
    setBursting(true);
    pushToast(t('Streaming 6 multilingual FB Live comments to LiveCommentParserAgent...', '৬টি বহুভাষিক লাইভ কমেন্ট প্রসেস হচ্ছে...'), 'info');
    try {
      for (const item of BURST_COMMENTS) {
        await processComment(item.author, item.comment);
        await new Promise((r) => setTimeout(r, 320));
      }
      pushToast(t('FB Live Burst complete: orders reserved, COD risk scored & SHA-256 audit updated.', 'লাইভ বার্স্ট সম্পন্ন: অর্ডার, রিস্ক স্কোর ও অডিট লগ আপডেট হয়েছে।'));
    } finally {
      setBursting(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customComment.trim()) return;
    await processComment('Live Viewer (Judge)', customComment.trim());
    setCustomComment('');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Live Stream Stage & Featured SKU */}
      <div className="lg:col-span-5 space-y-4">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="relative aspect-video bg-slate-900">
            <img
              src={featuredProduct?.image_url || ASSET_IMAGES.heroDhaka}
              alt={featuredProduct?.name_en || 'FB Live Featured SKU'}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute top-3 left-3 flex items-center gap-2 text-xs font-semibold text-white bg-red-700/90 px-2.5 py-1 rounded-md">
              <span>FB LIVE</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="h-3.5 w-3.5" /> {viewerCount}
              </span>
            </div>
            <div className="absolute bottom-3 left-3 right-3 text-white">
              <p className="font-mono text-xs text-amber-300">
                Featured: {featuredProduct?.sku} · Stock: {Math.max(0, (featuredProduct?.stock_qty ?? 0) - (featuredProduct?.reserved_qty ?? 0))} avail ({featuredProduct?.reserved_qty ?? 0} held)
              </p>
              <p className="text-base font-bold">{featuredProduct?.name_en}</p>
              <p className="text-xs text-slate-200">
                {featuredProduct?.name_bn} · {formatBDT(featuredProduct?.price_bdt ?? 0)}
              </p>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('Switch Featured Live SKU', 'লাইভ প্রোডাক্ট পরিবর্তন করুন')}
              </label>
              <select
                value={featuredSku}
                onChange={(e) => setFeaturedSku(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-stone-50 px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {state.products.slice(0, 8).map((p) => (
                  <option key={p.sku} value={p.sku}>
                    {p.sku} — {p.name_en} ({formatBDT(p.price_bdt)} · Avail {Math.max(0, p.stock_qty - p.reserved_qty)})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleSimulateBurst}
              disabled={bursting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>
                {bursting
                  ? t('Streaming Live Comments...', 'লাইভ কমেন্ট প্রসেস হচ্ছে...')
                  : t('Simulate FB Live Order Burst (6 Multilingual Comments)', 'ফেসবুক লাইভ অর্ডার বার্স্ট সিমুলেট করুন')}
              </span>
            </button>

            <form onSubmit={handleCustomSubmit} className="flex gap-2">
              <input
                type="text"
                value={customComment}
                onChange={(e) => setCustomComment(e.target.value)}
                placeholder={t('Type any Bangla/Banglish live comment...', 'বাংলা বা বাংলিশ কমেন্ট লিখুন...')}
                className="flex-1 rounded-lg border border-slate-300 bg-stone-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-700"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Right: Real-Time Comment Parser & Order Pipeline */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('LiveCommentParserAgent & Atomic Stock Hold Stream', 'লাইভ কমেন্ট পার্সার ও অটো স্টক হোল্ড স্ট্রিম')}
            </h3>
            <p className="text-xs text-slate-500">
              {t(
                'Extracts SKU, qty, zone, masked phone -> Reserves stock 30m -> Runs COD Risk Guard -> Appends /audit SHA-256.',
                'SKU, পরিমাণ, এলাকা ও মাস্কড ফোন বের করে ৩০ মিনিটের স্টক হোল্ড ও COD রিস্ক যাচাই করে।',
              )}
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-800 dark:text-emerald-400">
            {feed.length} processed
          </span>
        </div>

        <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {feed.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-200 bg-stone-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-900 dark:text-white">{item.author}</span>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                  {item.parsed && (
                    <>
                      <span>{item.parsed.detected_lang}</span>
                      <span>·</span>
                      <span>Conf {(item.parsed.confidence * 100).toFixed(0)}%</span>
                    </>
                  )}
                  {item.orderId && (
                    <>
                      <span>·</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Order {item.orderId}</span>
                    </>
                  )}
                </div>
              </div>

              <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">“{item.raw}”</p>

              {item.parsed && (
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 sm:grid-cols-4 border-t border-slate-200 pt-2 dark:border-slate-800">
                  <div>SKU: {item.parsed.sku}</div>
                  <div>Qty: {item.parsed.qty}</div>
                  <div className="truncate">Zone: {item.parsed.zone}</div>
                  <div>Pay: {item.parsed.payment_preference}</div>
                </div>
              )}

              {item.riskScore !== undefined && (
                <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
                  {item.riskScore >= 70 ? (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      COD Risk {item.riskScore}/100 — Held for ৳200 bKash Advance + HITL Review
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      COD Risk {item.riskScore}/100 — Stock Reserved (30m Hold)
                    </span>
                  )}
                </div>
              )}

              {item.error && <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-400">{item.error}</p>}

              {item.parsed?.bilingual_reply && (
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 rounded p-2 border border-slate-200 dark:border-slate-800">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-400">AI Reply: </span>
                  {item.parsed.bilingual_reply}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
