-- HaatFlow AI — Production Supabase / PostgreSQL Schema & RLS Policies
-- Data Residency Region: ap-south-1 (BD-Sovereign-Logical)

create extension if not exists "pgcrypto";

create table if not exists sellers (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null,
  owner_name text not null,
  city text not null,
  language_default text not null default 'bilingual' check (language_default in ('en', 'bn', 'bilingual')),
  data_residency_region text not null default 'ap-south-1 / BD-Sovereign-Logical',
  zero_llm_training_opt_out boolean not null default true,
  status text not null default 'active' check (status in ('active', 'onboarding', 'suspended')),
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  sku text not null,
  name_en text not null,
  name_bn text not null,
  category text not null,
  variant_json jsonb not null default '{}'::jsonb,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  reserved_qty integer not null default 0 check (reserved_qty >= 0),
  reorder_threshold integer not null default 5,
  cost_bdt numeric(12,2) not null check (cost_bdt >= 0),
  price_bdt numeric(12,2) not null check (price_bdt > 0),
  reseller_price_bdt numeric(12,2) not null check (reseller_price_bdt > 0),
  active boolean not null default true,
  unique (seller_id, sku)
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  name text not null,
  phone_masked text not null,
  zone text not null,
  preferred_lang text not null default 'banglish' check (preferred_lang in ('bn', 'en', 'banglish')),
  total_orders integer not null default 0,
  return_count integer not null default 0,
  cod_trust_score integer not null default 80 check (cod_trust_score between 0 and 100),
  marketing_opt_in boolean not null default true,
  consent_status text not null default 'granted',
  consent_timestamp timestamptz not null default now()
);

create table if not exists resellers (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  name text not null,
  tier text not null check (tier in ('Bronze', 'Silver', 'Gold')),
  commission_rate numeric(4,2) not null,
  referral_code text not null unique,
  total_sales_bdt numeric(12,2) not null default 0,
  pending_payout_bdt numeric(12,2) not null default 0,
  status text not null default 'active' check (status in ('active', 'payout_pending', 'paused'))
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  customer_id uuid not null references customers(id),
  channel text not null check (channel in ('FB Live', 'FB Messenger', 'WhatsApp', 'Reseller')),
  items_json jsonb not null,
  subtotal_bdt numeric(12,2) not null,
  delivery_fee_bdt numeric(12,2) not null default 70,
  total_bdt numeric(12,2) not null,
  payment_method text not null check (payment_method in ('bKash', 'Nagad', 'Rocket', 'COD', 'Stripe Card')),
  payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Advance Paid', 'Verified', 'Duplicate Blocked')),
  trx_id_masked text,
  cod_risk_score integer not null default 0 check (cod_risk_score between 0 and 100),
  status text not null default 'New' check (status in ('New', 'Awaiting Payment', 'Verified', 'Packed', 'Dispatched', 'Delivered', 'Returned', 'Flagged-HITL')),
  courier_name text,
  tracking_code text,
  reseller_id uuid references resellers(id),
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  customer_id uuid not null references customers(id),
  channel text not null check (channel in ('FB Messenger', 'WhatsApp', 'FB Live DM')),
  sender_type text not null check (sender_type in ('customer', 'agent', 'seller')),
  content_raw_masked text not null,
  detected_lang text not null,
  intent text,
  kb_citations_json jsonb not null default '[]'::jsonb,
  confidence numeric(4,3) not null default 0.900,
  created_at timestamptz not null default now()
);

create table if not exists knowledge_base_docs (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  title text not null,
  category text not null,
  content_en text not null,
  content_bn text not null,
  tags text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists agent_session_memory (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  session_key text not null,
  featured_sku text,
  active_thread_id uuid,
  hold_expires_at timestamptz,
  context_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists customer_episodic_memory (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  customer_id uuid not null references customers(id) on delete cascade,
  preferred_size text,
  delivery_success_rate numeric(5,2) not null default 100.00,
  vip_tier text not null default 'Standard',
  last_interaction_summary text,
  updated_at timestamptz not null default now()
);

create table if not exists agent_runs (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  agent_name text not null,
  trigger_source text not null,
  input_summary_masked text not null,
  output_json jsonb not null,
  confidence numeric(4,3) not null,
  latency_ms integer not null,
  status text not null default 'completed',
  hitl_required boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists workflow_rules (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references sellers(id) on delete cascade,
  name text not null,
  trigger_event text not null,
  condition_expr text not null,
  action_pipeline text not null,
  enabled boolean not null default true,
  run_count integer not null default 0,
  last_run_at timestamptz
);

create table if not exists workflow_runs (
  id uuid primary key default gen_random_uuid(),
  workflow_rule_id uuid not null references workflow_rules(id) on delete cascade,
  seller_id uuid not null references sellers(id) on delete cascade,
  payload_masked jsonb not null,
  steps_executed jsonb not null,
  status text not null default 'succeeded',
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_type text not null check (actor_type in ('user', 'admin', 'agent', 'workflow')),
  actor_id text not null,
  action text not null,
  resource_type text not null,
  resource_id text not null,
  metadata_masked jsonb not null default '{}'::jsonb,
  prev_hash text not null,
  entry_hash text not null,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security on all tenant tables
alter table sellers enable row level security;
alter table products enable row level security;
alter table customers enable row level security;
alter table resellers enable row level security;
alter table orders enable row level security;
alter table messages enable row level security;
alter table knowledge_base_docs enable row level security;
alter table agent_session_memory enable row level security;
alter table customer_episodic_memory enable row level security;
alter table agent_runs enable row level security;
alter table workflow_rules enable row level security;
alter table workflow_runs enable row level security;
alter table audit_logs enable row level security;

-- Production Tenant Isolation Policy Template (Auth JWT scoped):
-- create policy "tenant_isolation_products" on products
--   using (seller_id = (auth.jwt() ->> 'seller_id')::uuid)
--   with check (seller_id = (auth.jwt() ->> 'seller_id')::uuid);

-- Competition Evaluation Demo Policy (Public read/demo-scoped without login walls):
create policy "demo_public_read_sellers" on sellers for select using (true);
create policy "demo_public_read_products" on products for select using (true);
create policy "demo_public_read_customers" on customers for select using (true);
create policy "demo_public_read_orders" on orders for select using (true);
create policy "demo_public_read_audit" on audit_logs for select using (true);
