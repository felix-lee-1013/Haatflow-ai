import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { Eye } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { formatBDT, formatUSD, formatShortTime } from '../../lib/format';
import type { AgentRun } from '../../types/haatflow';

const CHANNEL_SERIES = [
  { day: 'Sun', 'FB Live': 24500, Messenger: 11200, WhatsApp: 14800, Reseller: 8200 },
  { day: 'Mon', 'FB Live': 19200, Messenger: 13400, WhatsApp: 16200, Reseller: 9400 },
  { day: 'Tue', 'FB Live': 31800, Messenger: 12100, WhatsApp: 15900, Reseller: 11200 },
  { day: 'Wed', 'FB Live': 28400, Messenger: 14500, WhatsApp: 19400, Reseller: 10500 },
  { day: 'Thu', 'FB Live': 42100, Messenger: 17800, WhatsApp: 22100, Reseller: 14800 },
  { day: 'Fri', 'FB Live': 53900, Messenger: 21200, WhatsApp: 26400, Reseller: 18600 },
  { day: 'Sat', 'FB Live': 46200, Messenger: 19400, WhatsApp: 23800, Reseller: 16100 },
];

const DELIVERY_SERIES = [
  { week: 'W1', Delivered: 91, Returned: 9 },
  { week: 'W2', Delivered: 93, Returned: 7 },
  { week: 'W3', Delivered: 95, Returned: 5 },
  { week: 'W4', Delivered: 96, Returned: 4 },
];

const PIE_COLORS = ['#065F46', '#D97706', '#0284C7', '#64748B'];

export const DashboardModule: React.FC<{ onNavigateTab?: (tab: string) => void }> = ({ onNavigateTab }) => {
  const { state, t } = useHaatFlow();
  const [selectedRun, setSelectedRun] = useState<AgentRun | null>(state.agent_runs[0] ?? null);

  const gmvTotal = state.orders.reduce((s, o) => s + o.total_bdt, 0);
  const activeLiveOrders = state.orders.filter((o) => o.channel === 'FB Live').length;
  const verifiedTotal = state.orders
    .filter((o) => o.payment_status === 'Verified')
    .reduce((s, o) => s + o.total_bdt, 0);
  const pendingTotal = state.orders
    .filter((o) => o.payment_status !== 'Verified')
    .reduce((s, o) => s + o.total_bdt, 0);
  const codPrevented = state.orders
    .filter((o) => o.cod_risk_score >= 70)
    .reduce((s, o) => s + o.total_bdt, 0);
  const inTransit = state.orders.filter((o) => o.status === 'Dispatched').length;
  const resellerRev = state.orders
    .filter((o) => o.channel === 'Reseller')
    .reduce((s, o) => s + o.total_bdt, 0);
  const resellerSharePct = gmvTotal > 0 ? Math.round((resellerRev / gmvTotal) * 100) : 0;

  const paymentMix = ['bKash', 'Nagad', 'COD', 'Stripe Card'].map((method) => ({
    name: method,
    value: state.orders.filter((o) => o.payment_method === method).length || 1,
  }));

  const kpis = [
    {
      label: t("Today's GMV", 'আজকের মোট বিক্রি (GMV)'),
      value: formatBDT(gmvTotal),
      sub: `${formatUSD(gmvTotal)} · ${state.orders.length} orders`,
    },
    {
      label: t('Active Live-Sale Orders', 'লাইভ সেল অর্ডার'),
      value: String(activeLiveOrders),
      sub: t('30-min stock hold active', '৩০ মিনিট স্টক হোল্ড সক্রিয়'),
    },
    {
      label: t('Verified vs. Pending', 'ভেরিফায়েড বনাম পেন্ডিং'),
      value: formatBDT(verifiedTotal),
      sub: `${formatBDT(pendingTotal)} ${t('awaiting payment', 'পেমেন্ট অপেক্ষমান')}`,
    },
    {
      label: t('COD Fraud Prevented', 'COD জালিয়াতি প্রতিরোধ'),
      value: formatBDT(codPrevented),
      sub: t('Held for ৳200 bKash advance', '২০০৳ অগ্রিমের জন্য হোল্ড'),
    },
    {
      label: t('Courier In-Transit', 'কুরিয়ার ট্রানজিট'),
      value: String(inTransit),
      sub: 'Pathao · Steadfast · DHL',
    },
    {
      label: t('Reseller Share', 'রিসেলার শেয়ার'),
      value: `${resellerSharePct}%`,
      sub: `${formatBDT(resellerRev)} ${t('attributed', 'বিক্রি')}`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{kpi.label}</p>
            <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white tabular-nums">{kpi.value}</p>
            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 truncate">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('7-Day Revenue by Channel (৳)', 'চ্যানেল অনুযায়ী ৭ দিনের আয় (৳)')}
            </h3>
            <span className="text-xs text-slate-500">FB Live · WA · Reseller</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CHANNEL_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="FB Live" stackId="a" fill="#065F46" />
                <Bar dataKey="WhatsApp" stackId="a" fill="#059669" />
                <Bar dataKey="Messenger" stackId="a" fill="#D97706" />
                <Bar dataKey="Reseller" stackId="a" fill="#0284C7" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            {t('Payment Mix', 'পেমেন্ট মাধ্যম')}
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentMix} dataKey="value" nameKey="name" innerRadius={45} outerRadius={72} paddingAngle={3}>
                  {paymentMix.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('Delivery Success vs. Return %', 'ডেলিভারি সাফল্য বনাম রিটার্ন %')}
            </h3>
            <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400">96% Success</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DELIVERY_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip />
                <Area type="monotone" dataKey="Delivered" stroke="#065F46" fill="#065F46" fillOpacity={0.18} />
                <Area type="monotone" dataKey="Returned" stroke="#DC2626" fill="#DC2626" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live AI Activity Feed + Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('Live AI Agent Activity Feed', 'লাইভ AI এজেন্ট অ্যাক্টিভিটি ফিড')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('Click any execution to inspect structured JSON & confidence.', 'বিস্তারিত JSON দেখতে যেকোনো সারিতে ক্লিক করুন।')}
              </p>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('live')}
                className="rounded-md bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 whitespace-nowrap"
              >
                {t('Open FB Live Studio', 'ফেসবুক লাইভ স্টুডিও')}
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {state.agent_runs.slice(0, 7).map((run) => (
              <button
                key={run.id}
                type="button"
                onClick={() => setSelectedRun(run)}
                className={`w-full flex items-center justify-between gap-3 py-2.5 px-2 text-left rounded-md transition-colors ${
                  selectedRun?.id === run.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/30'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">{run.agent_name}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-[11px] text-slate-500">{run.trigger_source}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {(run.confidence * 100).toFixed(0)}% conf
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 truncate">
                    {run.input_summary_masked}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500 font-mono">
                  <span>{formatShortTime(run.created_at)}</span>
                  <Eye className="h-3.5 w-3.5 text-slate-400" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Trace Inspector */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
            {t('Agent Decision Inspector', 'এজেন্ট ডিসিশন ইন্সপেক্টর')}
          </h3>
          {selectedRun ? (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300 font-mono">
                <span>Agent: {selectedRun.agent_name}</span>
                <span>·</span>
                <span>Latency: {selectedRun.latency_ms}ms</span>
                <span>·</span>
                <span>Status: {selectedRun.status}</span>
              </div>
              <div className="rounded-lg border border-slate-200 bg-stone-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <p className="text-[11px] font-semibold text-slate-500 mb-1">PII-Masked Input</p>
                <p className="text-slate-800 dark:text-slate-200">{selectedRun.input_summary_masked}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-950 p-3 text-emerald-300 font-mono text-[11px] overflow-x-auto">
                <pre>{JSON.stringify(selectedRun.output_json, null, 2)}</pre>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Select an agent run to inspect telemetry.</p>
          )}
        </div>
      </div>
    </div>
  );
};
