import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { formatBDT } from '../../lib/format';

export const ResellersModule: React.FC = () => {
  const { state, t, approveResellerPayout } = useHaatFlow();

  const totalResellerSales = state.resellers.reduce((s, r) => s + r.total_sales_bdt, 0);
  const totalPendingPayout = state.resellers.reduce((s, r) => s + r.pending_payout_bdt, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">{t('Active Micro-Distributors', 'সক্রিয় রিসেলার নেটওয়ার্ক')}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{state.resellers.length}</p>
          <p className="text-xs text-slate-500">Bronze 10% · Silver 15% · Gold 20%</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">{t('Attributed Wholesale GMV', 'মোট রিসেলার বিক্রি')}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{formatBDT(totalResellerSales)}</p>
          <p className="text-xs text-emerald-700 dark:text-emerald-400">Synced with Thursday bKash settlement</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500">{t('Pending Commission Payouts', 'বকেয়া কমিশন পেআউট')}</p>
          <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            {formatBDT(totalPendingPayout)}
          </p>
          <p className="text-xs text-slate-500">Payouts &gt;= ৳5,000 require HITL sign-off</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-stone-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Reseller &amp; Hub</th>
              <th className="px-4 py-3 font-semibold">Tier &amp; Rate</th>
              <th className="px-4 py-3 font-semibold">Referral Code</th>
              <th className="px-4 py-3 font-semibold text-right">Total Sales</th>
              <th className="px-4 py-3 font-semibold text-right">Pending Payout</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Payout Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {state.resellers.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900 dark:text-white">{r.name}</div>
                  <div className="text-[11px] text-slate-500">{r.city}</div>
                </td>
                <td className="px-4 py-3 font-mono">
                  {r.tier} ({Math.round(r.commission_rate * 100)}%)
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-emerald-800 dark:text-emerald-400">
                  {r.referral_code}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{formatBDT(r.total_sales_bdt)}</td>
                <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                  {formatBDT(r.pending_payout_bdt)}
                </td>
                <td className="px-4 py-3">{r.status}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {r.pending_payout_bdt > 0 ? (
                    <button
                      type="button"
                      onClick={() => approveResellerPayout(r.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-800 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-900"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Settle Payout</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">Settled</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
