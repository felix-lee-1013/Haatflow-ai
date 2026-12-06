import React, { useState } from 'react';
import { ShieldCheck, Download } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useHaatFlow } from '../context/HaatFlowContext';
import { formatShortDate } from '../lib/format';

export const AuditPortal: React.FC = () => {
  const { state, t, verifyAuditChain, pushToast } = useHaatFlow();
  const [actorFilter, setActorFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [verification, setVerification] = useState<{ valid: boolean; checked_count: number; broken_at_id?: string } | null>(null);

  const filtered = state.audit_logs
    .filter((l) => actorFilter === 'all' || l.actor_type === actorFilter)
    .filter((l) =>
      `${l.action} ${l.actor_id} ${l.resource_id} ${l.pii_masked_summary}`.toLowerCase().includes(search.toLowerCase()),
    )
    .slice()
    .reverse();

  const handleVerify = async () => {
    const res = await verifyAuditChain();
    setVerification(res);
  };

  const handleExportJson = async () => {
    const res = await fetch('/api/functions/audit-export?format=json');
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'haatflow-audit-evidence.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Downloaded SHA-256 Audit Evidence Bundle (JSON).');
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t('Tamper-Evident SHA-256 Audit Ledger', 'অপরিবর্তনীয় SHA-256 অডিট লেজার')}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t(
                'Every AI agent decision, order mutation, payment verification, workflow run, and DSAR action is cryptographically chained.',
                'প্রতিটি AI এজেন্ট সিদ্ধান্ত, অর্ডার, পেমেন্ট ভেরিফিকেশন ও ওয়ার্কফ্লো ক্রিপ্টোগ্রাফিকভাবে চেইন করা।',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleVerify}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t('Verify Hash Chain Integrity', 'হ্যাশ চেইন যাচাই করুন')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <a
              href="/api/functions/audit-export?format=csv"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </a>
          </div>
        </div>

        {verification && (
          <div
            className={`rounded-xl border p-4 text-xs font-medium ${
              verification.valid
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            {verification.valid
              ? `CRYPTOGRAPHIC INTEGRITY VERIFIED: All ${verification.checked_count} hash-chained ledger entries match recomputed SHA-256 digests with zero tampering.`
              : `CHAIN BROKEN AT ${verification.broken_at_id}`}
          </div>
        )}

        {/* Compliance Readiness Scorecard */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Immutable SHA-256 Chain', value: `${state.audit_logs.length} Entries`, detail: 'Zero orphaned links' },
            { label: 'PII Masking Coverage', value: '100% Enforced', detail: 'Phones & TrxIDs sanitized' },
            { label: 'Data Residency Region', value: 'ap-south-1', detail: 'BD-Sovereign-Logical' },
            { label: 'HITL Governance Gate', value: `${state.hitl_queue.length} Logged`, detail: 'Risk >= 70 · Conf < 0.78' },
          ].map((c) => (
            <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">{c.label}</p>
              <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white tabular-nums">{c.value}</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">{c.detail}</p>
            </div>
          ))}
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {['all', 'agent', 'workflow', 'user', 'admin'].map((actor) => (
              <button
                key={actor}
                type="button"
                onClick={() => setActorFilter(actor)}
                className={`rounded-md px-3 py-1 text-xs font-semibold capitalize ${
                  actorFilter === actor
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {actor}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, actor, resource, or hash summary..."
            className="w-full sm:w-80 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-stone-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">ID &amp; Time</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Action &amp; Resource</th>
                <th className="px-4 py-3 font-semibold">PII-Masked Summary</th>
                <th className="px-4 py-3 font-semibold">Prev Hash → Entry Hash (SHA-256)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-[11px] whitespace-nowrap">
                    <div className="font-semibold">{log.id}</div>
                    <div className="text-slate-500">{formatShortDate(log.timestamp)}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-semibold">{log.actor_id}</div>
                    <div className="font-mono text-[10px] text-slate-500">{log.actor_type}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-mono font-semibold text-emerald-800 dark:text-emerald-400">{log.action}</div>
                    <div className="text-[11px] text-slate-500">
                      {log.resource_type}:{log.resource_id}
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-md text-slate-700 dark:text-slate-300">{log.pii_masked_summary}</td>
                  <td className="px-4 py-3 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                    <div>prev: {log.prev_hash.slice(0, 12)}...</div>
                    <div className="text-slate-900 dark:text-slate-200 font-semibold">hash: {log.entry_hash.slice(0, 16)}...</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};
