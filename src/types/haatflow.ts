export type LanguageMode = 'en' | 'bn';

export type OrderChannel = 'FB Live' | 'FB Messenger' | 'WhatsApp' | 'Reseller';
export type PaymentMethod = 'bKash' | 'Nagad' | 'Rocket' | 'COD' | 'Stripe Card';
export type PaymentStatus = 'Pending' | 'Advance Paid' | 'Verified' | 'Duplicate Blocked';
export type OrderStatus =
  | 'New'
  | 'Awaiting Payment'
  | 'Verified'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered'
  | 'Returned'
  | 'Flagged-HITL';

export type CourierName = 'Pathao' | 'Steadfast' | 'RedX' | 'Sundarban' | 'DHL Diaspora';

export interface Seller {
  id: string;
  shop_name: string;
  shop_name_bn: string;
  owner_name: string;
  city: string;
  language_default: 'en' | 'bn' | 'bilingual';
  data_residency_region: string;
  zero_llm_training_opt_out: boolean;
  status: 'active' | 'onboarding' | 'suspended';
  avatar_url?: string;
  monthly_gmv_bdt: number;
  created_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  sku: string;
  name_en: string;
  name_bn: string;
  category: string;
  variant_json: {
    sizes?: string[];
    colors?: string[];
    weight?: string;
  };
  stock_qty: number;
  reserved_qty: number;
  reorder_threshold: number;
  cost_bdt: number;
  price_bdt: number;
  reseller_price_bdt: number;
  active: boolean;
  image_url?: string;
}

export interface Customer {
  id: string;
  seller_id: string;
  name: string;
  phone_masked: string;
  zone: string;
  preferred_lang: 'bn' | 'en' | 'banglish';
  total_orders: number;
  return_count: number;
  cod_trust_score: number;
  marketing_opt_in: boolean;
  consent_status: 'granted' | 'revoked';
  consent_timestamp: string;
  anonymized?: boolean;
}

export interface OrderItem {
  sku: string;
  name_en: string;
  name_bn: string;
  variant: string;
  qty: number;
  unit_price_bdt: number;
}

export interface Order {
  id: string;
  seller_id: string;
  customer_id: string;
  customer_name: string;
  customer_phone_masked: string;
  zone: string;
  channel: OrderChannel;
  items_json: OrderItem[];
  subtotal_bdt: number;
  delivery_fee_bdt: number;
  total_bdt: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  trx_id_masked?: string;
  cod_risk_score: number;
  status: OrderStatus;
  courier_name?: CourierName;
  tracking_code?: string;
  reseller_id?: string;
  created_at: string;
}

export interface Message {
  id: string;
  seller_id: string;
  customer_id: string;
  customer_name: string;
  channel: 'FB Messenger' | 'WhatsApp' | 'FB Live DM';
  sender_type: 'customer' | 'agent' | 'seller';
  content_raw_masked: string;
  detected_lang: 'Bangla' | 'Banglish' | 'English';
  intent: string;
  kb_citations_json: { id: string; title: string }[];
  confidence: number;
  created_at: string;
}

export interface Reseller {
  id: string;
  seller_id: string;
  name: string;
  city: string;
  tier: 'Bronze' | 'Silver' | 'Gold';
  commission_rate: number;
  referral_code: string;
  total_sales_bdt: number;
  pending_payout_bdt: number;
  status: 'active' | 'payout_pending' | 'paused';
}

export interface KnowledgeBaseDoc {
  id: string;
  seller_id: string;
  title: string;
  category: string;
  content_en: string;
  content_bn: string;
  tags: string[];
  updated_at: string;
}

export interface AgentSessionMemory {
  id: string;
  seller_id: string;
  session_key: string;
  featured_sku: string;
  active_thread_id: string;
  hold_expires_at: string;
  context_summary: string;
  updated_at: string;
}

export interface CustomerEpisodicMemory {
  id: string;
  seller_id: string;
  customer_id: string;
  customer_name: string;
  preferred_size: string;
  delivery_success_rate: number;
  vip_tier: 'VIP Gold' | 'Trusted' | 'Standard' | 'Watchlist';
  last_interaction_summary: string;
  updated_at: string;
}

export interface AgentRun {
  id: string;
  seller_id: string;
  agent_name:
    | 'SupervisorOrchestrator'
    | 'LiveCommentParserAgent'
    | 'BilingualSalesConciergeAgent'
    | 'RiskAndPaymentGuardAgent'
    | 'ContentAndCampaignAgent'
    | 'LogisticsAndResellerOpsAgent';
  trigger_source: string;
  input_summary_masked: string;
  output_json: Record<string, unknown>;
  confidence: number;
  latency_ms: number;
  status: 'completed' | 'hitl_escalated' | 'blocked';
  hitl_required: boolean;
  created_at: string;
}

export interface WorkflowRule {
  id: string;
  seller_id: string;
  name: string;
  name_bn: string;
  trigger_event: string;
  condition_expr: string;
  action_pipeline: string;
  enabled: boolean;
  run_count: number;
  last_run_at: string;
}

export interface WorkflowRun {
  id: string;
  workflow_rule_id: string;
  workflow_name: string;
  seller_id: string;
  payload_masked: Record<string, unknown>;
  steps_executed: string[];
  status: 'succeeded' | 'hitl_queued' | 'skipped';
  created_at: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor_type: 'user' | 'admin' | 'agent' | 'workflow';
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  confidence?: number;
  pii_masked_summary: string;
  prev_hash: string;
  entry_hash: string;
}

export interface HitlQueueItem {
  id: string;
  seller_id: string;
  type: 'cod_high_risk' | 'low_confidence_ai' | 'reseller_payout' | 'duplicate_trxid' | 'refund_request';
  title: string;
  summary_masked: string;
  risk_or_amount: string;
  confidence: number;
  resource_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface FeatureFlag {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
}

export interface HaatFlowState {
  sellers: Seller[];
  products: Product[];
  customers: Customer[];
  orders: Order[];
  messages: Message[];
  resellers: Reseller[];
  knowledge_base_docs: KnowledgeBaseDoc[];
  agent_session_memory: AgentSessionMemory[];
  customer_episodic_memory: CustomerEpisodicMemory[];
  agent_runs: AgentRun[];
  workflow_rules: WorkflowRule[];
  workflow_runs: WorkflowRun[];
  audit_logs: AuditLog[];
  hitl_queue: HitlQueueItem[];
  feature_flags: FeatureFlag[];
  ai_mode: 'gemini_live' | 'deterministic_fallback';
}
