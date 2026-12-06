import React, { useState } from 'react';
import { Play, Plus } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { formatShortTime } from '../../lib/format';

export const MemoryWorkflowModule: React.FC = () => {
  const { state, t, toggleWorkflow, testRunWorkflow, addKnowledgeDoc } = useHaatFlow();
  const [showKbForm, setShowKbForm] = useState(false);
  const [kbForm, setKbForm] = useState({ title: '', category: 'Shipping Policy', content_en: '', content_bn: '', tags: '' });

  const handleAddKb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbForm.title || !kbForm.content_en) return;
    await addKnowledgeDoc({
      seller_id: 'sel-nusrat-01',
      ...kbForm,
    });
    setKbForm({ title: '', category: 'Shipping Policy', content_en: '', content_bn: '', tags: '' });
    setShowKbForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Workflow Automation Studio */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {t('Event-Driven Workflow Automation Studio (6 Active Rules)', 'ইভেন্ট-ড্রিভেন ওয়ার্কফ্লো অটোমেশন স্টুডিও')}
          </h3>
          <p className="text-xs text-slate-500">
            {t('Toggle automations ON/OFF or click Test Run to execute and write to /audit.', 'যেকোনো ওয়ার্কফ্লো চালু/বন্ধ করুন অথবা টেস্ট রান করে অডিট লগ দেখুন।')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {state.workflow_rules.map((rule) => (
            <div
              key={rule.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                      {rule.trigger_event} · {rule.run_count} runs
                    </p>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{rule.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleWorkflow(rule.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                      rule.enabled
                        ? 'bg-emerald-800 text-white'
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {rule.enabled ? 'ON' : 'OFF'}
                  </button>
                </div>
                <p className="mt-2 font-mono text-[11px] text-slate-500">IF {rule.condition_expr}</p>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{rule.action_pipeline}</p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="font-mono text-[11px] text-slate-500">Last: {formatShortTime(rule.last_run_at)}</span>
                <button
                  type="button"
                  onClick={() => testRunWorkflow(rule.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <Play className="h-3 w-3" />
                  <span>Test Run Workflow</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Workflow Runs */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-3">Recent Workflow Execution Trace</h4>
          <div className="space-y-2">
            {state.workflow_runs.slice(0, 5).map((run) => (
              <div
                key={run.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-stone-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950"
              >
                <div>
                  <span className="font-semibold">{run.workflow_name}</span>
                  <span className="mx-2 text-slate-400">·</span>
                  <span className="text-slate-600 dark:text-slate-300">{run.steps_executed.join(' -> ')}</span>
                </div>
                <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  {run.status} · {formatShortTime(run.created_at)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Tier Memory & Semantic Knowledge Base */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t('3-Tier Memory & Semantic Knowledge Base (RAG)', '৩-স্তরের মেমোরি ও নলেজ বেস')}
            </h3>
            <p className="text-xs text-slate-500">
              Working Session Memory · Customer Episodic Memory · Semantic Policy KB
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowKbForm((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add KB Policy</span>
          </button>
        </div>

        {showKbForm && (
          <form onSubmit={handleAddKb} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Policy Title"
                value={kbForm.title}
                onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                placeholder="Category (e.g. Shipping Policy)"
                value={kbForm.category}
                onChange={(e) => setKbForm({ ...kbForm, category: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="English Grounded Policy Content"
              value={kbForm.content_en}
              onChange={(e) => setKbForm({ ...kbForm, content_en: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <textarea
              rows={2}
              placeholder="Bangla Policy Content (বাংলা)"
              value={kbForm.content_bn}
              onChange={(e) => setKbForm({ ...kbForm, content_bn: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <button type="submit" className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white">
              Save KB Document
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
              Tier 1 &amp; 2: Working Session + Customer Episodic Memory
            </h4>
            {state.agent_session_memory.map((m) => (
              <div key={m.id} className="rounded-lg border border-slate-100 bg-stone-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  Session: {m.session_key} · Featured {m.featured_sku}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{m.context_summary}</p>
              </div>
            ))}
            {state.customer_episodic_memory.map((e) => (
              <div key={e.id} className="rounded-lg border border-slate-100 bg-stone-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                <p className="font-semibold">
                  {e.customer_name} · {e.vip_tier} · {e.delivery_success_rate}% delivery rate
                </p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300">{e.last_interaction_summary}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-2.5 max-h-[420px] overflow-y-auto">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
              Tier 3: Semantic Knowledge Base ({state.knowledge_base_docs.length} Docs)
            </h4>
            {state.knowledge_base_docs.map((doc) => (
              <div key={doc.id} className="rounded-lg border border-slate-100 bg-stone-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  {doc.id} · {doc.category}
                </p>
                <p className="font-bold text-slate-900 dark:text-white">{doc.title}</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{doc.content_en}</p>
                <p className="mt-1 text-slate-500">{doc.content_bn}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
