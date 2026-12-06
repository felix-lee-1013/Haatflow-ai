import React, { useState } from 'react';
import { Sparkles, Copy } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { formatBDT } from '../../lib/format';

export const CampaignStudioModule: React.FC<{ initialSku?: string }> = ({ initialSku }) => {
  const { state, t, generateCampaignPost, pushToast } = useHaatFlow();
  const [sku, setSku] = useState(initialSku || 'JMD-BLUE-01');
  const [platform, setPlatform] = useState('FB Post');
  const [preset, setPreset] = useState('Eid Collection');
  const [language, setLanguage] = useState<'Bangla' | 'English' | 'Bilingual Mix'>('Bilingual Mix');
  const [generating, setGenerating] = useState(false);
  const [output, setOutput] = useState<{
    headline: string;
    body: string;
    bundle_advice: string;
    cta: string;
    hashtags: string[];
    model_used: string;
  } | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const post = await generateCampaignPost({ sku, platform, preset, language });
      setOutput(post);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!output) return;
    const text = `${output.headline}\n\n${output.body}\n\n${output.cta}\n\n${output.hashtags.join(' ')}`;
    navigator.clipboard?.writeText(text);
    pushToast('Copied campaign copy to clipboard.');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4"
      >
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t('ContentAndCampaignAgent Studio', 'AI প্রোডাক্ট পোস্ট ও ক্যাম্পেইন স্টুডিও')}
          </h3>
          <p className="text-xs text-slate-500">
            {t('Grounded in real catalog SKU prices, stock, and Nusrat brand voice memory.', 'ক্যাটালগ মূল্য ও ব্র্যান্ড ভয়েস মেমোরি অনুযায়ী কপি তৈরি।')}
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Product SKU</label>
          <select
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-stone-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            {state.products.map((p) => (
              <option key={p.sku} value={p.sku}>
                {p.sku} — {p.name_en} ({formatBDT(p.price_bdt)})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-stone-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option>FB Post</option>
              <option>Live Script</option>
              <option>WhatsApp Broadcast</option>
              <option>IG Carousel</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Campaign Preset</label>
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-stone-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option>Eid Collection</option>
              <option>Pohela Boishakh</option>
              <option>Winter Mela</option>
              <option>Flash Sale</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Language Mode</label>
          <div className="grid grid-cols-3 gap-2">
            {(['Bangla', 'English', 'Bilingual Mix'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLanguage(l)}
                className={`rounded-lg border px-2.5 py-2 text-xs font-semibold ${
                  language === l
                    ? 'border-emerald-700 bg-emerald-800 text-white'
                    : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={generating}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          <span>{generating ? t('Generating Copy...', 'তৈরি হচ্ছে...') : t('Generate Grounded Campaign', 'ক্যাম্পেইন তৈরি করুন')}</span>
        </button>
      </form>

      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('Generated Campaign Preview', 'জেনারেটেড ক্যাম্পেইন প্রিভিউ')}
          </h3>
          {output && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Post</span>
            </button>
          )}
        </div>

        {output ? (
          <div className="space-y-4 text-sm">
            <div className="rounded-lg border border-slate-200 bg-stone-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 mb-1">
                {platform} · {preset} · {output.model_used}
              </p>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">{output.headline}</h4>
              <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-200">{output.body}</p>
              <p className="mt-3 text-xs font-semibold text-emerald-800 dark:text-emerald-400">{output.cta}</p>
              <p className="mt-2 font-mono text-xs text-slate-500">{output.hashtags.join(' ')}</p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>Bundle &amp; Margin Advice:</strong> {output.bundle_advice}
            </div>
          </div>
        ) : (
          <p className="py-16 text-center text-xs text-slate-500">
            Select a SKU, festival preset, and language mode, then click Generate Grounded Campaign.
          </p>
        )}
      </div>
    </div>
  );
};
