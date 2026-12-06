import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { useHaatFlow } from '../context/HaatFlowContext';

const AGENTS = [
  {
    name: 'SupervisorOrchestrator',
    role: 'Event Router, Guardrails & Budget Enforcement',
    input: 'FB Live comment, WhatsApp DM, Order event, Campaign request',
    output: 'Sub-agent dispatch + confidence check (< 0.78 -> HITL) + audit hash write',
    sla: '45ms routing',
  },
  {
    name: 'LiveCommentParserAgent',
    role: 'Bangla / Banglish / English NER & Order Extractor',
    input: '"Blue Jamdani M size confirm koren, Mirpur 10, 017****3344"',
    output: '{ sku: "JMD-BLUE-01", qty: 1, zone: "Mirpur 10", payment: "bKash" }',
    sla: '184ms parse',
  },
  {
    name: 'BilingualSalesConciergeAgent',
    role: 'KB-Grounded RAG Customer Assistant',
    input: 'WhatsApp / Messenger query + Semantic KB retrieval',
    output: 'Polite bilingual reply + [kb-xx] citation chips + zero price hallucination',
    sla: '210ms reply',
  },
  {
    name: 'RiskAndPaymentGuardAgent',
    role: 'COD Fraud Scoring & TrxID Duplicate Shield',
    input: 'Episodic return history + Zone heuristic + Ticket size + TrxID',
    output: 'Risk 0–100; >= 70 holds dispatch & requests ৳200 bKash advance',
    sla: '142ms check',
  },
  {
    name: 'ContentAndCampaignAgent',
    role: 'Culturally Resonant Copy & Bundle Advisor',
    input: 'SKU catalog + Brand voice memory + Festival preset (Eid / Pohela Boishakh)',
    output: 'Bangla / English / Mixed social copy + bundle & CTA',
    sla: '265ms draft',
  },
  {
    name: 'LogisticsAndResellerOpsAgent',
    role: 'Courier Optimization & Reseller Commission Engine',
    input: 'Destination zone + Weight + Reseller tier (10% / 15% / 20%)',
    output: 'Selects Pathao / Steadfast / RedX / DHL + Generates tracking & payout ledger',
    sla: '118ms book',
  },
];

export const ArchitecturePage: React.FC = () => {
  const { state, t } = useHaatFlow();
  const [selectedAgent, setSelectedAgent] = useState(AGENTS[0]);

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('System & Multi-Agent Architecture', 'সিস্টেম ও মাল্টি-এজেন্ট আর্কিটেকচার')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t(
              'Interactive topology of Supervisor + 5 Specialized Sub-Agents, 3-Tier Memory & RAG, Event-Driven Workflows, and PII/Audit layers.',
              'সুপারভাইজার + ৫টি বিশেষায়িত সাব-এজেন্ট, ৩-স্তরের মেমোরি, ইভেন্ট ওয়ার্কফ্লো এবং PII/অডিট লেয়ারের ইন্টারেক্টিভ টপোলজি।',
            )}
          </p>
        </div>

        {/* Multi-Agent Topology Diagram */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            01. Multi-Agent Orchestration Topology (Click any agent to inspect contract)
          </h2>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 space-y-4">
              {/* Supervisor Box */}
              <button
                type="button"
                onClick={() => setSelectedAgent(AGENTS[0])}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  selectedAgent.name === AGENTS[0].name
                    ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/30'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono text-emerald-800 dark:text-emerald-400">
                  <span>SUPERVISOR LAYER</span>
                  <span>{AGENTS[0].sla}</span>
                </div>
                <p className="mt-1 text-base font-bold">{AGENTS[0].name}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{AGENTS[0].role}</p>
              </button>

              {/* 5 Sub-Agents */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AGENTS.slice(1).map((agent) => {
                  const active = selectedAgent.name === agent.name;
                  return (
                    <button
                      key={agent.name}
                      type="button"
                      onClick={() => setSelectedAgent(agent)}
                      className={`rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-emerald-700 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/30'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                        <span>SUB-AGENT</span>
                        <span>{agent.sla}</span>
                      </div>
                      <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">{agent.name}</p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">{agent.role}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Agent Inspector */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-stone-50 p-5 dark:border-slate-800 dark:bg-slate-950 space-y-3">
              <p className="font-mono text-xs text-emerald-800 dark:text-emerald-400">SELECTED AGENT CONTRACT</p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedAgent.name}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{selectedAgent.role}</p>
              <div className="border-t border-slate-200 pt-3 dark:border-slate-800 space-y-2 text-xs">
                <div>
                  <span className="font-semibold">Input Signal:</span>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">{selectedAgent.input}</p>
                </div>
                <div>
                  <span className="font-semibold">Deterministic / LLM Output:</span>
                  <p className="mt-0.5 font-mono text-[11px] text-emerald-800 dark:text-emerald-400">{selectedAgent.output}</p>
                </div>
                <div>
                  <span className="font-semibold">Live Telemetry Runs:</span>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums">
                    {state.agent_runs.filter((r) => r.agent_name === selectedAgent.name).length} logged executions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Tier Memory & Event Pipeline */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">TIER 1 MEMORY</p>
            <h3 className="mt-1 text-base font-bold">Working / Session Memory</h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Tracks active Facebook Live featured SKU, open inbox thread state, and 30-minute atomic inventory holds (`agent_session_memory`).
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">TIER 2 MEMORY</p>
            <h3 className="mt-1 text-base font-bold">Customer Episodic Memory</h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Stores per-customer preferred language (BN/Banglish/EN), preferred clothing size, COD return history, and VIP trust score (`customer_episodic_memory`).
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">TIER 3 RAG</p>
            <h3 className="mt-1 text-base font-bold">Semantic Knowledge Base</h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Grounds every AI reply in editable bilingual policies (`knowledge_base_docs`: Inside/Outside Dhaka courier rates, bKash rules, Jamdani care) with `[kb-xx]` citations.
            </p>
          </div>
        </section>

        {/* Tech Stack Topology */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">02. Production Tech Stack Topology</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            {[
              { layer: 'Frontend SPA', tech: 'React 19 · TypeScript · Vite · Tailwind CSS · Recharts · Zod' },
              { layer: 'Server & Edge Layer', tech: 'Express / Edge Functions (ai-orchestrator, audit-export)' },
              { layer: 'AI & NLP Runtime', tech: '@google/genai (gemini-4-hydrogen) + Deterministic Banglish Engine' },
              { layer: 'Data & Security', tech: 'PostgreSQL RLS · PII Masking · SHA-256 Audit Ledger' },
            ].map((item) => (
              <div key={item.layer} className="rounded-lg border border-slate-200 bg-stone-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <p className="font-semibold text-slate-900 dark:text-white">{item.layer}</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{item.tech}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
};
