import React, { useState } from 'react';
import { Download, UserX } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useHaatFlow } from '../context/HaatFlowContext';

const ERD_NODES = [
  { table: 'sellers', pk: 'id (uuid)', fk: 'root tenant', rowsKey: 'sellers', region: 'ap-south-1' },
  { table: 'products', pk: 'id (uuid)', fk: 'seller_id -> sellers.id', rowsKey: 'products', region: 'ap-south-1' },
  { table: 'customers', pk: 'id (uuid)', fk: 'seller_id -> sellers.id', rowsKey: 'customers', region: 'ap-south-1' },
  { table: 'orders', pk: 'id (uuid)', fk: 'seller_id, customer_id, reseller_id', rowsKey: 'orders', region: 'ap-south-1' },
  { table: 'messages', pk: 'id (uuid)', fk: 'seller_id, customer_id', rowsKey: 'messages', region: 'ap-south-1' },
  { table: 'resellers', pk: 'id (uuid)', fk: 'seller_id -> sellers.id', rowsKey: 'resellers', region: 'ap-south-1' },
  { table: 'knowledge_base_docs', pk: 'id (uuid)', fk: 'seller_id -> sellers.id', rowsKey: 'knowledge_base_docs', region: 'ap-south-1' },
  { table: 'agent_runs', pk: 'id (uuid)', fk: 'seller_id -> sellers.id', rowsKey: 'agent_runs', region: 'ap-south-1' },
  { table: 'workflow_rules', pk: 'id (uuid)', fk: 'seller_id -> sellers.id', rowsKey: 'workflow_rules', region: 'ap-south-1' },
  { table: 'audit_logs', pk: 'id (uuid)', fk: 'prev_hash -> entry_hash (SHA-256)', rowsKey: 'audit_logs', region: 'ap-south-1' },
] as const;

export const DataPortal: React.FC = () => {
  const { state, t, exportDataSubject, anonymizeDataSubject, pushToast } = useHaatFlow();
  const [activeTable, setActiveTable] = useState<string>('orders');
  const [dsarBundle, setDsarBundle] = useState<any>(null);

  const tableDataMap: Record<string, unknown[]> = {
    sellers: state.sellers,
    products: state.products,
    customers: state.customers,
    orders: state.orders,
    messages: state.messages,
    resellers: state.resellers,
    knowledge_base_docs: state.knowledge_base_docs,
    agent_runs: state.agent_runs,
    workflow_rules: state.workflow_rules,
    audit_logs: state.audit_logs,
  };

  const activeRows = tableDataMap[activeTable] ?? [];

  const handleExportAllJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'haatflow-database-snapshot.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported complete database snapshot (JSON).');
  };

  const handleExportTableCsv = () => {
    if (activeRows.length === 0) return;
    const keys = Object.keys(activeRows[0] as Record<string, unknown>);
    const csvRows = activeRows.map((row) =>
      keys
        .map((k) => {
          const val = (row as Record<string, unknown>)[k];
          const str = typeof val === 'object' ? JSON.stringify(val) : String(val ?? '');
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(','),
    );
    const blob = new Blob([[keys.join(','), ...csvRows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `haatflow-${activeTable}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Exported ${activeTable}.csv`);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t('Data Architecture, Live ERD & BD Data Sovereignty', 'ডেটা আর্কিটেকচার, ERD ও ডেটা সার্বভৌমত্ব')}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t(
                'Interactive relational schema explorer, 3-tier memory inspection, ap-south-1 residency controls, and DSAR export/erasure.',
                'লাইভ স্কিমা এক্সপ্লোরার, ৩-স্তরের মেমোরি, ডেটা রেসিডেন্সি এবং DSAR এক্সপোর্ট ও ইরেজার।',
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExportAllJson}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Full JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportTableCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Table CSV</span>
            </button>
          </div>
        </div>

        {/* Interactive ERD Grid */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Interactive Entity-Relationship Topology (Click any table to inspect live rows)
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {ERD_NODES.map((node) => {
              const count = (tableDataMap[node.rowsKey] ?? []).length;
              const selected = activeTable === node.table;
              return (
                <button
                  key={node.table}
                  type="button"
                  onClick={() => setActiveTable(node.table)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    selected
                      ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/30'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono font-bold">
                    <span>{node.table}</span>
                    <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">{count}</span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-slate-500 truncate">{node.fk}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-400">{node.region}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Live Row Explorer */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold font-mono text-slate-900 dark:text-white">
              SELECT * FROM {activeTable} ({activeRows.length} rows)
            </h3>
          </div>
          <div className="max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-[11px] text-emerald-300 dark:border-slate-800">
            <pre>{JSON.stringify(activeRows.slice(0, 8), null, 2)}</pre>
          </div>
        </section>

        {/* Bangladesh Data Sovereignty & DSAR Right-to-Erasure */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Bangladesh Data Sovereignty &amp; Customer DSAR Controls
            </h2>
            <p className="text-xs text-slate-500">
              Logical Region: ap-south-1 / BD-Sovereign-Logical · Zero External LLM Training Opt-Out: ENFORCED (true)
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Phone (Masked)</th>
                  <th className="py-2 pr-3">Zone</th>
                  <th className="py-2 pr-3">Consent Status</th>
                  <th className="py-2 text-right">DSAR Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.customers.slice(0, 6).map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-3 font-semibold">{c.name}</td>
                    <td className="py-2.5 pr-3 font-mono">{c.phone_masked}</td>
                    <td className="py-2.5 pr-3">{c.zone}</td>
                    <td className="py-2.5 pr-3 font-mono">
                      {c.consent_status} · opt-in: {String(c.marketing_opt_in)}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={async () => setDsarBundle(await exportDataSubject(c.id))}
                        className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-100 dark:border-slate-700"
                      >
                        DSAR Export JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => anonymizeDataSubject(c.id)}
                        disabled={c.anonymized}
                        className="inline-flex items-center gap-1 rounded border border-red-300 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40 dark:border-red-900 dark:text-red-400"
                      >
                        <UserX className="h-3 w-3" />
                        <span>{c.anonymized ? 'Anonymized' : 'Erase PII'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {dsarBundle && (
            <div className="rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-[11px] text-emerald-300 max-h-64 overflow-auto">
              <pre>{JSON.stringify(dsarBundle, null, 2)}</pre>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
};
