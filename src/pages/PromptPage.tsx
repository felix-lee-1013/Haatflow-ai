import React from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useHaatFlow } from '../context/HaatFlowContext';

const TRACEABILITY_MATRIX = [
  { requirement: 'Public Landing + Bilingual Toggle + Judge Quick-Nav', route: '/', status: 'Implemented & Live' },
  { requirement: 'Full 8-Module Seller OS Workspace + 3-Tier Memory + Workflows', route: '/app', status: 'Implemented & Live' },
  { requirement: 'Guided Seller Sandbox + 1-Click Simulate FB Live Burst', route: '/demo-user', status: 'Implemented & Live' },
  { requirement: 'Guided Admin Sandbox + HITL + Guardrail Tester', route: '/demo-admin', status: 'Implemented & Live' },
  { requirement: 'Multi-Tenant Directory, Agent Telemetry, RBAC & Feature Flags', route: '/admin', status: 'Implemented & Live' },
  { requirement: 'Interactive ERD, Live Table Explorer, Sovereignty & DSAR', route: '/data', status: 'Implemented & Live' },
  { requirement: 'OWASP LLM Top 10, PII Redaction Tester, RLS & Runbook', route: '/security', status: 'Implemented & Live' },
  { requirement: 'Supervisor + 5 Sub-Agents Topology & RAG Pipeline', route: '/architecture', status: 'Implemented & Live' },
  { requirement: '10-Slide Keyboard-Navigable Executive Presentation', route: '/presentation', status: 'Implemented & Live' },
  { requirement: '10-Slide Investor Pitch Deck with TAM/ARR Charts', route: '/pitchdeck', status: 'Implemented & Live' },
  { requirement: 'SHA-256 Hash-Chained Audit Ledger & JSON/CSV Export', route: '/audit', status: 'Implemented & Live' },
  { requirement: 'Product, API, Edge Functions, Schema & NLP Docs', route: '/docs', status: 'Implemented & Live' },
  { requirement: 'Master Prompt & Live Traceability Matrix', route: '/prompt', status: 'Implemented & Live' },
];

const MASTER_PROMPT_EXCERPT = `HAATFLOW AI — MASTER PROMPT (Zero to Launch | AI Builders Congress 2026)

1. CRITICAL COMPETITION & PUBLIC ACCESS RULES:
   - ZERO LOGIN WALLS across all 13 routes: /, /app, /demo-user, /demo-admin, /admin, /data, /security, /architecture, /presentation, /pitchdeck, /audit, /docs, /prompt.
   - One-shot completeness with rich realistic Bangladeshi F-Commerce seed data & deterministic zero-failure bilingual AI fallback.

2. CORE FUNCTIONAL MODULES:
   - Module A: Executive Seller Dashboard (GMV ৳ + USD, Recharts, Live AI Feed)
   - Module B: Facebook Live Selling Studio ("Simulate FB Live Burst", atomic 30-min stock hold, RiskAndPaymentGuardAgent)
   - Module C: Unified WhatsApp & FB Messenger Inbox (KB-grounded RAG replies with citation chips & quick actions)
   - Module D: Inventory & SKU Catalog (EN + BN names, stock/reserved, COGS, wholesale price, margin %)
   - Module E: Orders & Payment Reconciliation (bKash, Nagad, Rocket, COD, Stripe Card, TrxID duplicate block, Smart ৳200 COD Advance)
   - Module F: Shipping & Courier Coordination (Pathao, Steadfast, RedX, Sundarban, DHL Diaspora, packing slips)
   - Module G: AI Product Post & Campaign Studio (Eid / Pohela Boishakh / Winter Mela / Flash Sale)
   - Module H: Reseller & Micro-Distributor Management (Bronze 10%, Silver 15%, Gold 20%, payout approvals)

3. MULTI-AGENT ARCHITECTURE & 3-TIER MEMORY:
   - SupervisorOrchestrator + LiveCommentParserAgent + BilingualSalesConciergeAgent + RiskAndPaymentGuardAgent + ContentAndCampaignAgent + LogisticsAndResellerOpsAgent
   - Working Session Memory + Customer Episodic Memory + Semantic Knowledge Base (RAG)
   - 6 Toggleable Event-Driven Workflow Automations

4. RESPONSIBLE AI, SECURITY & DATA SOVEREIGNTY:
   - Pre-LLM PII Masking (017****3344, BKX****89A) + Prompt Injection & Price Grounding Guardrails
   - ap-south-1 / BD-Sovereign-Logical residency + Zero LLM Training Opt-Out + DSAR Export & Right-to-Erasure
   - SHA-256 Hash-Chained Audit Ledger with 1-Click Chain Integrity Verification`;

export const PromptPage: React.FC = () => {
  const { t } = useHaatFlow();

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('Master Prompt & Requirement Traceability Matrix', 'মাস্টার প্রম্পট ও রিকোয়ারমেন্ট ট্রেসেবিলিটি ম্যাট্রিক্স')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Verify every competition requirement mapped directly to its live, publicly accessible route.
          </p>
        </div>

        {/* Traceability Matrix */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-stone-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Requirement Scope</th>
                <th className="px-4 py-3 font-semibold">Live Public Route</th>
                <th className="px-4 py-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {TRACEABILITY_MATRIX.map((row) => (
                <tr key={row.route}>
                  <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">{row.requirement}</td>
                  <td className="px-4 py-2.5 font-mono">
                    <Link to={row.route} className="font-semibold text-emerald-800 hover:underline dark:text-emerald-400">
                      {row.route}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-700 dark:text-emerald-400">
                    {row.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Read-Only Master Prompt */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Read-Only Master Prompt Specification
          </h2>
          <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-stone-50 p-5 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {MASTER_PROMPT_EXCERPT}
          </pre>
        </div>
      </div>
    </Layout>
  );
};
