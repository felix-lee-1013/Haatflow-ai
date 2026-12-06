import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useHaatFlow } from '../context/HaatFlowContext';

const DOC_SECTIONS = [
  {
    id: 'product',
    title: 'Product & Domain Model',
    content: `HaatFlow AI is an AI-native Social Commerce Operating System built for 500,000+ Bangladeshi home-based entrepreneurs operating via Facebook Live, Messenger, and WhatsApp.

Core Modules:
- Executive Seller Dashboard: GMV (BDT + USD), channel mix, COD fraud prevented, courier transit, live agent feed.
- FB Live Studio: Multilingual Banglish/Bangla comment parser, atomic 30-minute stock reservation, waitlist overflow, and automated bKash/Nagad DM links.
- Omnichannel Inbox: Split-pane WhatsApp & Messenger console grounded in Semantic Knowledge Base ([kb-xx] citations) + Customer Episodic Memory.
- Orders & Payment Reconciliation: bKash, Nagad, Rocket, COD, Stripe Diaspora Card with duplicate TrxID detection and Smart ৳200 COD Advance Gate.
- Courier & Reseller Ops: Pathao (৳70), Steadfast, RedX (৳100), Sundarban (৳130), DHL Diaspora (৳2,800) + Bronze/Silver/Gold reseller commission ledgers.`,
  },
  {
    id: 'api',
    title: 'Edge Functions & REST API',
    content: `Edge Function 1: POST /api/functions/ai-orchestrator
Supported actions:
  1. "parse_live_comment" -> Invokes LiveCommentParserAgent + atomic stock hold + RiskAndPaymentGuardAgent
  2. "concierge_reply" -> Runs prompt-injection guardrails, retrieves knowledge_base_docs, invokes BilingualSalesConciergeAgent
  3. "generate_post" -> Invokes ContentAndCampaignAgent grounded in catalog prices & brand voice
  4. "score_cod_risk" -> Evaluates episodic return history, zone risk, and ticket size
  5. "test_guardrail" -> Executes PII sanitization + OWASP LLM01/LLM08/KB-price checks

Edge Function 2: GET /api/functions/audit-export?format=json|csv
Returns the SHA-256 hash-chained audit ledger with cryptographic chain_verification metadata.

Additional Endpoints:
- GET /api/state | POST /api/state/reset
- POST /api/orders | POST /api/orders/:id/verify-payment | POST /api/orders/:id/book-courier
- POST /api/workflows/:id/toggle | POST /api/workflows/:id/test
- POST /api/hitl/:id/resolve | POST /api/resellers/:id/payout
- GET /api/privacy/customers/:id/export | POST /api/privacy/customers/:id/anonymize`,
  },
  {
    id: 'database',
    title: 'Database Schema & RLS',
    content: `Relational PostgreSQL / Supabase Migration (/supabase/migrations/001_haatflow_schema.sql):
Tables (13 total):
  - sellers, products, customers, resellers, orders, messages
  - knowledge_base_docs, agent_session_memory, customer_episodic_memory
  - agent_runs, workflow_rules, workflow_runs, audit_logs

Row-Level Security (RLS):
  - All tenant tables enable RLS with JWT seller_id isolation for production multi-tenancy.
  - Competition evaluation policies enable zero-login public read/demo scoping across all 13 routes.
  - Data Residency: Every tenant tagged with data_residency_region = 'ap-south-1 / BD-Sovereign-Logical' and zero_llm_training_opt_out = true.`,
  },
  {
    id: 'nlp',
    title: 'Bilingual Bangla / Banglish NLP',
    content: `HaatFlow AI processes three linguistic registers simultaneously:
  1. Bangla Unicode Script: "২টা আমের আচার পাঠান ধানমন্ডি, বিকাশ করবো"
  2. Romanized Banglish: "Blue Jamdani M size confirm koren, Mirpur 10, 01711223344"
  3. English (Local & UK/US Diaspora): "Price koto? UK shipping hobe?"

Dual-Engine Reliability:
  - Primary: Server-side @google/genai (gemini-4-hydrogen) with Type.OBJECT strict JSON schema and ThinkingLevel.LOW.
  - Fallback: Deterministic Banglish/Bangla entity extractor & KB keyword scorer ensuring 100% live functionality even when no external API key is present.`,
  },
  {
    id: 'deployment',
    title: 'Build & Deployment Runbook',
    content: `Full-Stack Runtime Architecture:
  - Dev Server: "tsx server.ts" running Express on port 3000 with Vite HMR-disabled middleware.
  - Production Build: "npm run build" bundles React SPA into /dist; "npm start" runs Express serving /api/* + SPA fallback for direct route visits (/demo-user, /audit, /pitchdeck, etc.).
  - Environment Variables: GEMINI_API_KEY (server-only via process.env; zero browser exposure).`,
  },
];

export const DocsPage: React.FC = () => {
  const { t, pushToast } = useHaatFlow();
  const [activeId, setActiveId] = useState('product');
  const activeDoc = DOC_SECTIONS.find((s) => s.id === activeId) ?? DOC_SECTIONS[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeDoc.content);
    pushToast(`Copied ${activeDoc.title} documentation.`);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t('HaatFlow AI Engineering & Product Documentation', 'হাটফ্লো AI ডকুমেন্টেশন')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Complete specification for Product, Edge Functions, Database RLS, Bilingual NLP, and Deployment.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DOC_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveId(sec.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                activeId === sec.id
                  ? 'bg-emerald-800 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeDoc.title}</h2>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-200 bg-stone-50 dark:bg-slate-950 rounded-lg p-5 border border-slate-200 dark:border-slate-800">
            {activeDoc.content}
          </pre>
        </div>
      </div>
    </Layout>
  );
};
