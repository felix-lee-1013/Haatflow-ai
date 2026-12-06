import { createInitialSeedState } from '../src/data/seedData';
import type {
  AgentRun,
  AuditLog,
  CourierName,
  HaatFlowState,
  HitlQueueItem,
  KnowledgeBaseDoc,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  WorkflowRun,
} from '../src/types/haatflow';
import { isGeminiConfigured, scoreCodRiskDeterministic } from './aiEngine';
import {
  buildAuditPayloadString,
  computeSha256Hash,
  maskPhone,
  maskPII,
  maskTrxId,
  verifyAuditChain,
} from './security';

class HaatFlowStore {
  private state: HaatFlowState;

  constructor() {
    this.state = this.buildHydratedState();
  }

  private buildHydratedState(): HaatFlowState {
    const base = createInitialSeedState();
    // Re-hash audit logs using Node crypto SHA-256 for genuine cryptographic verification
    let prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
    const rehashedLogs: AuditLog[] = base.audit_logs.map((entry) => {
      const withoutHash = { ...entry, prev_hash: prevHash };
      const entryHash = computeSha256Hash(buildAuditPayloadString(withoutHash));
      prevHash = entryHash;
      return {
        ...withoutHash,
        entry_hash: entryHash,
      };
    });

    return {
      ...base,
      audit_logs: rehashedLogs,
      ai_mode: isGeminiConfigured() ? 'gemini_live' : 'deterministic_fallback',
    };
  }

  public getState(): HaatFlowState {
    return this.state;
  }

  public resetDemoState(): HaatFlowState {
    this.state = this.buildHydratedState();
    return this.state;
  }

  public appendAuditLog(params: {
    actor_type: AuditLog['actor_type'];
    actor_id: string;
    action: string;
    resource_type: string;
    resource_id: string;
    confidence?: number;
    summary: string;
  }): AuditLog {
    const { maskedText } = maskPII(params.summary);
    const prevHash =
      this.state.audit_logs.length > 0
        ? this.state.audit_logs[this.state.audit_logs.length - 1].entry_hash
        : '0000000000000000000000000000000000000000000000000000000000000000';
    const id = `aud-${String(this.state.audit_logs.length + 1).padStart(3, '0')}`;
    const timestamp = new Date().toISOString();
    const draft: Omit<AuditLog, 'entry_hash'> = {
      id,
      timestamp,
      actor_type: params.actor_type,
      actor_id: params.actor_id,
      action: params.action,
      resource_type: params.resource_type,
      resource_id: params.resource_id,
      confidence: params.confidence,
      pii_masked_summary: maskedText,
      prev_hash: prevHash,
    };
    const entryHash = computeSha256Hash(buildAuditPayloadString(draft));
    const entry: AuditLog = { ...draft, entry_hash: entryHash };
    this.state.audit_logs.push(entry);
    return entry;
  }

  public verifyAuditIntegrity() {
    return verifyAuditChain(this.state.audit_logs);
  }

  public addAgentRun(run: Omit<AgentRun, 'id' | 'created_at'>): AgentRun {
    const newRun: AgentRun = {
      ...run,
      id: `agr-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
      created_at: new Date().toISOString(),
    };
    this.state.agent_runs.unshift(newRun);
    if (this.state.agent_runs.length > 50) this.state.agent_runs.pop();
    return newRun;
  }

  public reserveProductAndCreateOrder(params: {
    seller_id: string;
    customer_name: string;
    phone: string;
    zone: string;
    channel: Order['channel'];
    sku: string;
    variant: string;
    qty: number;
    payment_method: PaymentMethod;
    trx_id?: string;
    confidence?: number;
  }): { order?: Order; waitlist?: boolean; error?: string; hitl_item?: HitlQueueItem } {
    const product = this.state.products.find((p) => p.sku === params.sku);
    if (!product) {
      return { error: `SKU ${params.sku} not found in catalog.` };
    }

    const available = product.stock_qty - product.reserved_qty;
    if (available < params.qty) {
      this.appendAuditLog({
        actor_type: 'workflow',
        actor_id: 'wf-01',
        action: 'LIVE_WAITLIST_QUEUED',
        resource_type: 'product',
        resource_id: product.sku,
        summary: `Waitlisted ${params.qty}x ${product.sku} (only ${available} available) for ${maskPhone(params.phone)}`,
      });
      return {
        waitlist: true,
        error: `Only ${available} unit(s) of ${product.name_en} available. Buyer placed on 30-min waitlist.`,
      };
    }

    const phoneMasked = params.phone.includes('****') ? params.phone : maskPhone(params.phone);
    const existingCustomer = this.state.customers.find(
      (c) => c.phone_masked === phoneMasked || c.name.toLowerCase() === params.customer_name.toLowerCase(),
    );

    const deliveryFee =
      params.zone.includes('UK') || params.zone.includes('USA') || params.zone.includes('UAE')
        ? 2800
        : params.zone.includes('Sub-Dhaka') || params.zone.includes('Gazipur') || params.zone.includes('Savar')
          ? 100
          : params.zone.includes('Dhaka')
            ? 70
            : 130;

    const subtotal = product.price_bdt * params.qty;
    const total = subtotal + deliveryFee;
    const risk = scoreCodRiskDeterministic({
      customer: existingCustomer,
      zone: params.zone,
      paymentMethod: params.payment_method,
      totalBdt: total,
    });

    // Check duplicate TrxID if provided
    let paymentStatus: Order['payment_status'] = 'Pending';
    let trxMasked: string | undefined = undefined;
    if (params.trx_id && params.trx_id.trim()) {
      trxMasked = maskTrxId(params.trx_id);
      const duplicate = this.state.orders.some((o) => o.trx_id_masked === trxMasked);
      if (duplicate) {
        paymentStatus = 'Duplicate Blocked';
        return { error: `Duplicate payment TrxID (${trxMasked}) blocked by RiskAndPaymentGuardAgent.` };
      }
      paymentStatus = 'Verified';
    }

    // Atomic reservation
    product.reserved_qty += params.qty;

    // Low stock protection workflow check
    const remainingAfterHold = product.stock_qty - product.reserved_qty;
    const lowStockRule = this.state.workflow_rules.find((w) => w.id === 'wf-04');
    if (lowStockRule?.enabled && remainingAfterHold <= product.reorder_threshold) {
      lowStockRule.run_count += 1;
      lowStockRule.last_run_at = new Date().toISOString();
      this.state.workflow_runs.unshift({
        id: `wfr-${Date.now().toString(36)}`,
        workflow_rule_id: lowStockRule.id,
        workflow_name: lowStockRule.name,
        seller_id: product.seller_id,
        payload_masked: { sku: product.sku, remaining: remainingAfterHold, threshold: product.reorder_threshold },
        steps_executed: ['Detected low stock threshold', 'Alerted seller', 'Paused live auto-promo'],
        status: 'succeeded',
        created_at: new Date().toISOString(),
      });
    }

    const orderId = `HF-${1041 + this.state.orders.length}`;
    const status: OrderStatus = risk.hitl_required
      ? 'Flagged-HITL'
      : paymentStatus === 'Verified'
        ? 'Verified'
        : 'Awaiting Payment';

    const newOrder: Order = {
      id: orderId,
      seller_id: params.seller_id,
      customer_id: existingCustomer?.id ?? `cus-${Date.now().toString(36)}`,
      customer_name: params.customer_name,
      customer_phone_masked: phoneMasked,
      zone: params.zone,
      channel: params.channel,
      items_json: [
        {
          sku: product.sku,
          name_en: product.name_en,
          name_bn: product.name_bn,
          variant: params.variant || 'Standard',
          qty: params.qty,
          unit_price_bdt: product.price_bdt,
        },
      ],
      subtotal_bdt: subtotal,
      delivery_fee_bdt: deliveryFee,
      total_bdt: total,
      payment_method: params.payment_method,
      payment_status: paymentStatus,
      trx_id_masked: trxMasked,
      cod_risk_score: risk.risk_score,
      status,
      created_at: new Date().toISOString(),
    };

    this.state.orders.unshift(newOrder);

    let hitlItem: HitlQueueItem | undefined;
    if (risk.hitl_required) {
      hitlItem = {
        id: `hitl-${Date.now().toString(36)}`,
        seller_id: params.seller_id,
        type: 'cod_high_risk',
        title: `High-Risk COD Order ${orderId} (${params.zone})`,
        summary_masked: `Customer ${phoneMasked} scored ${risk.risk_score}/100 COD risk for ৳${total.toLocaleString('en-US')}.`,
        risk_or_amount: `Risk ${risk.risk_score}/100 · ৳${total.toLocaleString('en-US')}`,
        confidence: params.confidence ?? 0.91,
        resource_id: orderId,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      this.state.hitl_queue.unshift(hitlItem);
    }

    this.appendAuditLog({
      actor_type: 'agent',
      actor_id: risk.hitl_required ? 'RiskAndPaymentGuardAgent' : 'LiveCommentParserAgent',
      action: risk.hitl_required ? 'COD_RISK_FLAGGED_HITL' : 'LIVE_ORDER_RESERVED',
      resource_type: 'order',
      resource_id: orderId,
      confidence: params.confidence ?? 0.94,
      summary: `Created ${params.channel} order ${orderId} (${params.qty}x ${product.sku}, ৳${total}) for ${phoneMasked}`,
    });

    return { order: newOrder, hitl_item: hitlItem };
  }

  public verifyOrderPayment(orderId: string, trxId: string, method: PaymentMethod): { order?: Order; error?: string } {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (!order) return { error: 'Order not found.' };

    const masked = maskTrxId(trxId);
    const duplicate = this.state.orders.some((o) => o.id !== orderId && o.trx_id_masked === masked);
    if (duplicate) {
      this.appendAuditLog({
        actor_type: 'agent',
        actor_id: 'RiskAndPaymentGuardAgent',
        action: 'DUPLICATE_TRXID_BLOCKED',
        resource_type: 'order',
        resource_id: orderId,
        confidence: 0.99,
        summary: `Blocked duplicate ${method} TrxID ${masked} submitted for ${orderId}`,
      });
      return { error: `Duplicate TrxID ${masked} detected across ledger. Payment rejected.` };
    }

    order.payment_method = method;
    order.payment_status = 'Verified';
    order.trx_id_masked = masked;
    if (order.status === 'New' || order.status === 'Awaiting Payment' || order.status === 'Flagged-HITL') {
      order.status = 'Verified';
    }

    this.appendAuditLog({
      actor_type: 'workflow',
      actor_id: 'wf-03',
      action: 'PAYMENT_TRXID_VERIFIED',
      resource_type: 'order',
      resource_id: orderId,
      confidence: 0.99,
      summary: `Verified unique ${method} TrxID ${masked} (৳${order.total_bdt}) for ${orderId}`,
    });

    return { order };
  }

  public bookCourier(orderId: string, courier: CourierName): { order?: Order; error?: string } {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (!order) return { error: 'Order not found.' };
    if (order.status === 'Flagged-HITL') {
      return { error: 'Order is held for HITL risk review. Approve in HITL or collect ৳200 advance first.' };
    }
    const prefixMap: Record<CourierName, string> = {
      Pathao: 'PTH',
      Steadfast: 'STF',
      RedX: 'RDX',
      Sundarban: 'SDB',
      'DHL Diaspora': 'DHL',
    };
    const tracking = `${prefixMap[courier]}-BD-${Math.floor(10000 + Math.random() * 89999)}`;
    order.courier_name = courier;
    order.tracking_code = tracking;
    order.status = 'Dispatched';

    this.appendAuditLog({
      actor_type: 'agent',
      actor_id: 'LogisticsAndResellerOpsAgent',
      action: 'COURIER_BOOKED',
      resource_type: 'shipment',
      resource_id: tracking,
      confidence: 0.98,
      summary: `Booked ${courier} for order ${orderId} (${order.zone}) tracking ${tracking}`,
    });

    return { order };
  }

  public updateOrderStatus(orderId: string, status: OrderStatus): Order | undefined {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (!order) return undefined;
    order.status = status;
    this.appendAuditLog({
      actor_type: 'user',
      actor_id: 'seller_workspace',
      action: 'ORDER_STATUS_UPDATED',
      resource_type: 'order',
      resource_id: orderId,
      summary: `Updated order ${orderId} status to ${status}`,
    });
    return order;
  }

  public toggleWorkflow(ruleId: string): WorkflowRun | { enabled: boolean } | undefined {
    const rule = this.state.workflow_rules.find((w) => w.id === ruleId);
    if (!rule) return undefined;
    rule.enabled = !rule.enabled;
    this.appendAuditLog({
      actor_type: 'user',
      actor_id: 'workflow_studio',
      action: rule.enabled ? 'WORKFLOW_ENABLED' : 'WORKFLOW_DISABLED',
      resource_type: 'workflow_rule',
      resource_id: rule.id,
      summary: `${rule.enabled ? 'Enabled' : 'Paused'} workflow "${rule.name}"`,
    });
    return { enabled: rule.enabled };
  }

  public testRunWorkflow(ruleId: string): { run?: WorkflowRun; error?: string } {
    const rule = this.state.workflow_rules.find((w) => w.id === ruleId);
    if (!rule) return { error: 'Workflow rule not found.' };

    rule.run_count += 1;
    rule.last_run_at = new Date().toISOString();

    const samplePayloads: Record<string, { payload: Record<string, unknown>; steps: string[]; status: WorkflowRun['status'] }> = {
      'wf-01': {
        payload: { comment: 'Blue Jamdani confirm koren Mirpur 10 017****3344', sku: 'JMD-BLUE-01' },
        steps: ['LiveCommentParserAgent extracted SKU JMD-BLUE-01', 'Reserved 1 unit (30m hold)', 'Sent bilingual bKash DM'],
        status: 'succeeded',
      },
      'wf-02': {
        payload: { order_id: 'HF-1043', payment_method: 'COD', risk_score: 84 },
        steps: ['Matched COD & risk_score >= 70', 'Applied dispatch hold', 'Sent ৳200 advance link', 'Queued HITL item'],
        status: 'hitl_queued',
      },
      'wf-03': {
        payload: { order_id: 'HF-1048', trx_id_masked: 'BKX****11L', zone: 'Banani, Dhaka' },
        steps: ['Validated unique TrxID', 'LogisticsAgent chose Pathao (৳70)', 'Generated tracking & WhatsApp notice'],
        status: 'succeeded',
      },
      'wf-04': {
        payload: { sku: 'TNG-TAN-03', available_qty: 4, reorder_threshold: 5 },
        steps: ['Detected available_qty <= threshold', 'Paused FB Live auto-promo', 'Created restock PO draft'],
        status: 'succeeded',
      },
      'wf-05': {
        payload: { order_id: 'HF-1046', reseller_code: 'SHABNAM20', commission_bdt: 1380 },
        steps: ['Confirmed shipment Delivered', 'Credited ৳1,380 to Shabnam Boutique', 'Scheduled +24h review prompt'],
        status: 'succeeded',
      },
      'wf-06': {
        payload: { customer: '018****5539', idle_minutes: 135, marketing_opt_in: true },
        steps: ['Verified marketing_opt_in == true', 'ContentAgent drafted Banglish reminder', 'Sent WhatsApp recovery nudge'],
        status: 'succeeded',
      },
    };

    const spec = samplePayloads[ruleId] ?? {
      payload: { test: true },
      steps: ['Evaluated trigger', 'Executed pipeline'],
      status: 'succeeded' as const,
    };

    const run: WorkflowRun = {
      id: `wfr-${Date.now().toString(36)}`,
      workflow_rule_id: rule.id,
      workflow_name: rule.name,
      seller_id: rule.seller_id,
      payload_masked: spec.payload,
      steps_executed: spec.steps,
      status: spec.status,
      created_at: new Date().toISOString(),
    };
    this.state.workflow_runs.unshift(run);

    this.appendAuditLog({
      actor_type: 'workflow',
      actor_id: rule.id,
      action: 'WORKFLOW_TEST_EXECUTED',
      resource_type: 'workflow_run',
      resource_id: run.id,
      summary: `Executed "${rule.name}" (${spec.steps.length} steps)`,
    });

    return { run };
  }

  public resolveHitl(itemId: string, decision: 'approved' | 'rejected'): HitlQueueItem | undefined {
    const item = this.state.hitl_queue.find((h) => h.id === itemId);
    if (!item) return undefined;
    item.status = decision;

    if (item.type === 'cod_high_risk') {
      const order = this.state.orders.find((o) => o.id === item.resource_id);
      if (order) {
        order.status = decision === 'approved' ? 'Verified' : 'Returned';
      }
    } else if (item.type === 'reseller_payout' && decision === 'approved') {
      const reseller = this.state.resellers.find((r) => r.id === item.resource_id);
      if (reseller) {
        reseller.pending_payout_bdt = 0;
        reseller.status = 'active';
      }
    }

    this.appendAuditLog({
      actor_type: 'admin',
      actor_id: 'hitl_reviewer',
      action: decision === 'approved' ? 'HITL_APPROVED' : 'HITL_REJECTED',
      resource_type: item.type,
      resource_id: item.resource_id,
      confidence: item.confidence,
      summary: `${decision.toUpperCase()} HITL item "${item.title}"`,
    });

    return item;
  }

  public approveResellerPayout(resellerId: string) {
    const reseller = this.state.resellers.find((r) => r.id === resellerId);
    if (!reseller) return undefined;
    const amount = reseller.pending_payout_bdt;
    reseller.pending_payout_bdt = 0;
    reseller.status = 'active';
    this.appendAuditLog({
      actor_type: 'admin',
      actor_id: 'reseller_payout_ops',
      action: 'RESELLER_PAYOUT_SETTLED',
      resource_type: 'reseller',
      resource_id: reseller.id,
      summary: `Settled ৳${amount.toLocaleString('en-US')} payout to ${reseller.name} (${reseller.referral_code})`,
    });
    return reseller;
  }

  public addProduct(input: Omit<Product, 'id' | 'reserved_qty' | 'active'>): Product {
    const newProd: Product = {
      ...input,
      id: `prd-${Date.now().toString(36)}`,
      reserved_qty: 0,
      active: true,
    };
    this.state.products.unshift(newProd);
    this.appendAuditLog({
      actor_type: 'user',
      actor_id: 'catalog_manager',
      action: 'PRODUCT_CREATED',
      resource_type: 'product',
      resource_id: newProd.sku,
      summary: `Added SKU ${newProd.sku} (${newProd.name_en}) at ৳${newProd.price_bdt}`,
    });
    return newProd;
  }

  public addKnowledgeDoc(input: Omit<KnowledgeBaseDoc, 'id' | 'updated_at'>): KnowledgeBaseDoc {
    const doc: KnowledgeBaseDoc = {
      ...input,
      id: `kb-${String(this.state.knowledge_base_docs.length + 1).padStart(2, '0')}`,
      updated_at: new Date().toISOString(),
    };
    this.state.knowledge_base_docs.unshift(doc);
    this.appendAuditLog({
      actor_type: 'user',
      actor_id: 'kb_manager',
      action: 'KB_DOC_ADDED',
      resource_type: 'knowledge_base',
      resource_id: doc.id,
      summary: `Added Semantic KB document "${doc.title}" (${doc.category})`,
    });
    return doc;
  }

  public toggleFeatureFlag(key: string) {
    const flag = this.state.feature_flags.find((f) => f.key === key);
    if (!flag) return undefined;
    flag.enabled = !flag.enabled;
    this.appendAuditLog({
      actor_type: 'admin',
      actor_id: 'platform_ops',
      action: 'FEATURE_FLAG_TOGGLED',
      resource_type: 'feature_flag',
      resource_id: key,
      summary: `Set ${key} = ${flag.enabled}`,
    });
    return flag;
  }

  public exportDataSubject(customerId: string) {
    const customer = this.state.customers.find((c) => c.id === customerId);
    if (!customer) return undefined;
    const orders = this.state.orders.filter((o) => o.customer_id === customerId);
    const messages = this.state.messages.filter((m) => m.customer_id === customerId);
    const episodic = this.state.customer_episodic_memory.filter((e) => e.customer_id === customerId);

    this.appendAuditLog({
      actor_type: 'admin',
      actor_id: 'privacy_officer',
      action: 'DSAR_DATA_EXPORT',
      resource_type: 'customer',
      resource_id: customerId,
      summary: `Exported BD-sovereign DSAR JSON bundle for ${customer.phone_masked}`,
    });

    return {
      exported_at: new Date().toISOString(),
      data_residency_region: 'ap-south-1 / BD-Sovereign-Logical',
      customer,
      orders,
      messages,
      episodic_memory: episodic,
    };
  }

  public anonymizeDataSubject(customerId: string) {
    const customer = this.state.customers.find((c) => c.id === customerId);
    if (!customer) return undefined;
    const oldMasked = customer.phone_masked;
    customer.name = `Anonymized Subject (${customer.id})`;
    customer.phone_masked = '01X****XXXX';
    customer.zone = 'Redacted (BD-Sovereign Erasure)';
    customer.marketing_opt_in = false;
    customer.consent_status = 'revoked';
    customer.anonymized = true;

    for (const order of this.state.orders) {
      if (order.customer_id === customerId) {
        order.customer_name = customer.name;
        order.customer_phone_masked = '01X****XXXX';
      }
    }
    for (const mem of this.state.customer_episodic_memory) {
      if (mem.customer_id === customerId) {
        mem.customer_name = customer.name;
        mem.last_interaction_summary = '[ERASED BY RIGHT-TO-ERASURE REQUEST]';
      }
    }

    this.appendAuditLog({
      actor_type: 'admin',
      actor_id: 'privacy_officer',
      action: 'RIGHT_TO_ERASURE_ANONYMIZED',
      resource_type: 'customer',
      resource_id: customerId,
      summary: `Anonymized customer ${oldMasked} across orders & episodic memory while preserving financial ledger`,
    });

    return customer;
  }
}

export const store = new HaatFlowStore();
