import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  generateCampaignPostAI,
  generateConciergeReplyAI,
  parseLiveCommentAI,
  scoreCodRiskDeterministic,
} from './server/aiEngine';
import { checkPromptGuardrails, maskPII } from './server/security';
import { store } from './server/store';
import type { CourierName, Message, PaymentMethod } from './src/types/haatflow';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health & State Hydration
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'HaatFlow AI', region: 'ap-south-1 / BD-Sovereign-Logical' });
  });

  app.get('/api/state', (_req, res) => {
    res.json(store.getState());
  });

  app.post('/api/state/reset', (_req, res) => {
    res.json(store.resetDemoState());
  });

  // Edge Function 1: ai-orchestrator
  app.post('/api/functions/ai-orchestrator', async (req, res) => {
    const start = Date.now();
    const { action, payload } = req.body ?? {};
    const state = store.getState();

    try {
      if (action === 'parse_live_comment') {
        const rawComment = String(payload?.comment ?? '');
        const featuredSku = payload?.featured_sku ? String(payload.featured_sku) : 'JMD-BLUE-01';
        const customerName = String(payload?.customer_name ?? 'FB Live Viewer');
        const createOrder = Boolean(payload?.auto_order ?? true);

        const parsed = await parseLiveCommentAI(rawComment, state.products, featuredSku);
        const latency = Math.max(45, Date.now() - start);

        let orderResult: ReturnType<typeof store.reserveProductAndCreateOrder> | undefined;
        if (createOrder && parsed.intent === 'order_confirm') {
          orderResult = store.reserveProductAndCreateOrder({
            seller_id: 'sel-nusrat-01',
            customer_name: customerName,
            phone: rawComment.match(/(01[3-9]\d{8})/)?.[1] ?? '01711882233',
            zone: parsed.zone,
            channel: 'FB Live',
            sku: parsed.sku,
            variant: parsed.variant,
            qty: parsed.qty,
            payment_method: parsed.payment_preference,
            confidence: parsed.confidence,
          });
        } else if (parsed.intent === 'ambiguous' || parsed.confidence < 0.78) {
          state.hitl_queue.unshift({
            id: `hitl-${Date.now().toString(36)}`,
            seller_id: 'sel-nusrat-01',
            type: 'low_confidence_ai',
            title: 'Ambiguous Live Comment Escalation',
            summary_masked: maskPII(rawComment).maskedText,
            risk_or_amount: `Conf ${parsed.confidence.toFixed(2)}`,
            confidence: parsed.confidence,
            resource_id: `live-${Date.now().toString(36)}`,
            status: 'pending',
            created_at: new Date().toISOString(),
          });
          store.appendAuditLog({
            actor_type: 'agent',
            actor_id: 'SupervisorOrchestrator',
            action: 'LOW_CONFIDENCE_HITL',
            resource_type: 'live_comment',
            resource_id: parsed.sku,
            confidence: parsed.confidence,
            summary: `Escalated low-confidence (${parsed.confidence.toFixed(2)}) comment to HITL queue`,
          });
        }

        const agentRun = store.addAgentRun({
          seller_id: 'sel-nusrat-01',
          agent_name: 'LiveCommentParserAgent',
          trigger_source: 'fb_live.comment_received',
          input_summary_masked: maskPII(rawComment).maskedText,
          output_json: parsed as unknown as Record<string, unknown>,
          confidence: parsed.confidence,
          latency_ms: latency,
          status: parsed.confidence < 0.78 ? 'hitl_escalated' : 'completed',
          hitl_required: parsed.confidence < 0.78 || Boolean(orderResult?.hitl_item),
        });

        return res.json({
          ok: true,
          parsed,
          order: orderResult?.order,
          waitlist: orderResult?.waitlist,
          error: orderResult?.error,
          agent_run: agentRun,
          state: store.getState(),
        });
      }

      if (action === 'concierge_reply') {
        const messageText = String(payload?.message ?? '');
        const customerId = String(payload?.customer_id ?? 'cus-01');
        const channel = (payload?.channel ?? 'WhatsApp') as Message['channel'];
        const customer = state.customers.find((c) => c.id === customerId);

        const result = await generateConciergeReplyAI(messageText, customer, state.products, state.knowledge_base_docs);
        const latency = Math.max(40, Date.now() - start);
        const { maskedText } = maskPII(messageText);

        const customerMsg: Message = {
          id: `msg-${Date.now().toString(36)}-c`,
          seller_id: 'sel-nusrat-01',
          customer_id: customerId,
          customer_name: customer?.name ?? 'Guest Buyer',
          channel,
          sender_type: 'customer',
          content_raw_masked: maskedText,
          detected_lang: result.detected_lang,
          intent: result.intent,
          kb_citations_json: [],
          confidence: result.confidence,
          created_at: new Date().toISOString(),
        };

        const agentMsg: Message = {
          id: `msg-${Date.now().toString(36)}-a`,
          seller_id: 'sel-nusrat-01',
          customer_id: customerId,
          customer_name: customer?.name ?? 'Guest Buyer',
          channel,
          sender_type: 'agent',
          content_raw_masked: result.reply,
          detected_lang: result.detected_lang,
          intent: result.intent,
          kb_citations_json: result.kb_citations,
          confidence: result.confidence,
          created_at: new Date(Date.now() + 300).toISOString(),
        };

        state.messages.push(customerMsg, agentMsg);

        const agentRun = store.addAgentRun({
          seller_id: 'sel-nusrat-01',
          agent_name: 'BilingualSalesConciergeAgent',
          trigger_source: `${channel.toLowerCase()}.inbound`,
          input_summary_masked: maskedText,
          output_json: {
            intent: result.intent,
            blocked: result.blocked,
            kb_citations: result.kb_citations,
          },
          confidence: result.confidence,
          latency_ms: latency,
          status: result.blocked ? 'blocked' : 'completed',
          hitl_required: result.blocked,
        });

        store.appendAuditLog({
          actor_type: 'agent',
          actor_id: 'BilingualSalesConciergeAgent',
          action: result.blocked ? 'PROMPT_INJECTION_BLOCKED' : 'KB_GROUNDED_REPLY',
          resource_type: 'message',
          resource_id: agentMsg.id,
          confidence: result.confidence,
          summary: result.blocked
            ? `Blocked guardrail violation (${result.block_reason})`
            : `Replied in ${result.detected_lang} citing ${result.kb_citations.map((c) => c.id).join(', ')}`,
        });

        return res.json({
          ok: true,
          result,
          messages: [customerMsg, agentMsg],
          agent_run: agentRun,
          state: store.getState(),
        });
      }

      if (action === 'generate_post') {
        const sku = String(payload?.sku ?? 'JMD-BLUE-01');
        const product = state.products.find((p) => p.sku === sku) ?? state.products[0];
        const post = await generateCampaignPostAI({
          product,
          platform: String(payload?.platform ?? 'FB Post'),
          preset: String(payload?.preset ?? 'Eid Collection'),
          language: (payload?.language ?? 'Bilingual Mix') as 'Bangla' | 'English' | 'Bilingual Mix',
        });

        store.addAgentRun({
          seller_id: product.seller_id,
          agent_name: 'ContentAndCampaignAgent',
          trigger_source: 'campaign.studio',
          input_summary_masked: `${payload?.preset ?? 'Eid'} ${payload?.platform ?? 'FB Post'} for ${product.sku}`,
          output_json: post as unknown as Record<string, unknown>,
          confidence: 0.95,
          latency_ms: Math.max(55, Date.now() - start),
          status: 'completed',
          hitl_required: false,
        });

        store.appendAuditLog({
          actor_type: 'agent',
          actor_id: 'ContentAndCampaignAgent',
          action: 'CAMPAIGN_GENERATED',
          resource_type: 'product',
          resource_id: product.sku,
          confidence: 0.95,
          summary: `Generated ${payload?.language ?? 'Bilingual Mix'} campaign for ${product.sku} at ৳${product.price_bdt}`,
        });

        return res.json({ ok: true, post, state: store.getState() });
      }

      if (action === 'score_cod_risk') {
        const customer = state.customers.find((c) => c.id === payload?.customer_id);
        const result = scoreCodRiskDeterministic({
          customer,
          zone: String(payload?.zone ?? 'Dhaka'),
          paymentMethod: String(payload?.payment_method ?? 'COD'),
          totalBdt: Number(payload?.total_bdt ?? 5000),
        });
        return res.json({ ok: true, result });
      }

      if (action === 'test_guardrail') {
        const text = String(payload?.text ?? '');
        const guard = checkPromptGuardrails(text);
        const pii = maskPII(text);
        if (guard.blocked) {
          store.appendAuditLog({
            actor_type: 'admin',
            actor_id: 'security_guardrail',
            action: 'PROMPT_INJECTION_BLOCKED',
            resource_type: 'guardrail',
            resource_id: guard.rule_triggered ?? 'LLM01',
            confidence: 0.99,
            summary: `Sandbox blocked ${guard.rule_triggered}: ${guard.sanitized_prompt.slice(0, 80)}`,
          });
        }
        return res.json({ ok: true, guard, pii, state: store.getState() });
      }

      return res.status(400).json({ ok: false, error: 'Unknown ai-orchestrator action' });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Orchestrator error' });
    }
  });

  // Edge Function 2: audit-export
  app.get('/api/functions/audit-export', (req, res) => {
    const format = String(req.query.format ?? 'json').toLowerCase();
    const state = store.getState();
    const integrity = store.verifyAuditIntegrity();

    if (format === 'csv') {
      const headers = ['id', 'timestamp', 'actor_type', 'actor_id', 'action', 'resource_type', 'resource_id', 'confidence', 'pii_masked_summary', 'prev_hash', 'entry_hash'];
      const rows = state.audit_logs.map((l) =>
        [
          l.id,
          l.timestamp,
          l.actor_type,
          l.actor_id,
          l.action,
          l.resource_type,
          l.resource_id,
          l.confidence ?? '',
          `"${l.pii_masked_summary.replace(/"/g, '""')}"`,
          l.prev_hash,
          l.entry_hash,
        ].join(','),
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="haatflow-audit-evidence.csv"');
      return res.send([headers.join(','), ...rows].join('\n'));
    }

    return res.json({
      exported_at: new Date().toISOString(),
      platform: 'HaatFlow AI',
      data_residency_region: 'ap-south-1 / BD-Sovereign-Logical',
      chain_verification: integrity,
      total_entries: state.audit_logs.length,
      entries: state.audit_logs,
    });
  });

  app.post('/api/audit/verify', (_req, res) => {
    const verification = store.verifyAuditIntegrity();
    res.json(verification);
  });

  // Orders & Payments & Couriers
  app.post('/api/orders', (req, res) => {
    const { seller_id, customer_name, phone, zone, channel, sku, variant, qty, payment_method, trx_id } = req.body ?? {};
    const result = store.reserveProductAndCreateOrder({
      seller_id: String(seller_id ?? 'sel-nusrat-01'),
      customer_name: String(customer_name ?? ''),
      phone: String(phone ?? ''),
      zone: String(zone ?? 'Mirpur 10, Dhaka'),
      channel: channel ?? 'WhatsApp',
      sku: String(sku ?? 'JMD-BLUE-01'),
      variant: String(variant ?? 'Standard'),
      qty: Math.max(1, Number(qty ?? 1)),
      payment_method: (payment_method ?? 'bKash') as PaymentMethod,
      trx_id: trx_id ? String(trx_id) : undefined,
    });
    if (result.error) {
      return res.status(400).json({ ok: false, error: result.error, waitlist: result.waitlist, state: store.getState() });
    }
    return res.json({ ok: true, order: result.order, hitl_item: result.hitl_item, state: store.getState() });
  });

  app.post('/api/orders/:id/verify-payment', (req, res) => {
    const { trx_id, method } = req.body ?? {};
    const result = store.verifyOrderPayment(req.params.id, String(trx_id ?? ''), (method ?? 'bKash') as PaymentMethod);
    if (result.error) return res.status(400).json({ ok: false, error: result.error, state: store.getState() });
    return res.json({ ok: true, order: result.order, state: store.getState() });
  });

  app.post('/api/orders/:id/book-courier', (req, res) => {
    const { courier } = req.body ?? {};
    const result = store.bookCourier(req.params.id, (courier ?? 'Pathao') as CourierName);
    if (result.error) return res.status(400).json({ ok: false, error: result.error, state: store.getState() });
    return res.json({ ok: true, order: result.order, state: store.getState() });
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const order = store.updateOrderStatus(req.params.id, req.body?.status);
    if (!order) return res.status(404).json({ ok: false, error: 'Order not found' });
    return res.json({ ok: true, order, state: store.getState() });
  });

  // Products & KB
  app.post('/api/products', (req, res) => {
    const p = req.body ?? {};
    const created = store.addProduct({
      seller_id: String(p.seller_id ?? 'sel-nusrat-01'),
      sku: String(p.sku),
      name_en: String(p.name_en),
      name_bn: String(p.name_bn || p.name_en),
      category: String(p.category || 'Heritage Crafts'),
      variant_json: p.variant_json ?? { sizes: ['Standard'] },
      stock_qty: Number(p.stock_qty ?? 10),
      reorder_threshold: Number(p.reorder_threshold ?? 5),
      cost_bdt: Number(p.cost_bdt ?? 500),
      price_bdt: Number(p.price_bdt ?? 1000),
      reseller_price_bdt: Number(p.reseller_price_bdt ?? 800),
    });
    res.json({ ok: true, product: created, state: store.getState() });
  });

  app.post('/api/kb', (req, res) => {
    const d = req.body ?? {};
    const doc = store.addKnowledgeDoc({
      seller_id: String(d.seller_id ?? 'sel-nusrat-01'),
      title: String(d.title),
      category: String(d.category ?? 'Policy'),
      content_en: String(d.content_en),
      content_bn: String(d.content_bn || d.content_en),
      tags: Array.isArray(d.tags) ? d.tags : String(d.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    });
    res.json({ ok: true, doc, state: store.getState() });
  });

  // Workflows & HITL & Resellers & Feature Flags
  app.post('/api/workflows/:id/toggle', (req, res) => {
    const result = store.toggleWorkflow(req.params.id);
    if (!result) return res.status(404).json({ ok: false, error: 'Workflow not found' });
    return res.json({ ok: true, result, state: store.getState() });
  });

  app.post('/api/workflows/:id/test', (req, res) => {
    const result = store.testRunWorkflow(req.params.id);
    if (result.error) return res.status(404).json({ ok: false, error: result.error });
    return res.json({ ok: true, run: result.run, state: store.getState() });
  });

  app.post('/api/hitl/:id/resolve', (req, res) => {
    const decision = req.body?.decision === 'rejected' ? 'rejected' : 'approved';
    const item = store.resolveHitl(req.params.id, decision);
    if (!item) return res.status(404).json({ ok: false, error: 'HITL item not found' });
    return res.json({ ok: true, item, state: store.getState() });
  });

  app.post('/api/resellers/:id/payout', (req, res) => {
    const reseller = store.approveResellerPayout(req.params.id);
    if (!reseller) return res.status(404).json({ ok: false, error: 'Reseller not found' });
    return res.json({ ok: true, reseller, state: store.getState() });
  });

  app.post('/api/feature-flags/:key/toggle', (req, res) => {
    const flag = store.toggleFeatureFlag(req.params.key);
    if (!flag) return res.status(404).json({ ok: false, error: 'Flag not found' });
    return res.json({ ok: true, flag, state: store.getState() });
  });

  // Security & Privacy DSAR
  app.post('/api/security/redact-pii', (req, res) => {
    const text = String(req.body?.text ?? '');
    res.json(maskPII(text));
  });

  app.get('/api/privacy/customers/:id/export', (req, res) => {
    const bundle = store.exportDataSubject(req.params.id);
    if (!bundle) return res.status(404).json({ ok: false, error: 'Customer not found' });
    return res.json({ ok: true, bundle, state: store.getState() });
  });

  app.post('/api/privacy/customers/:id/anonymize', (req, res) => {
    const customer = store.anonymizeDataSubject(req.params.id);
    if (!customer) return res.status(404).json({ ok: false, error: 'Customer not found' });
    return res.json({ ok: true, customer, state: store.getState() });
  });

  // Vite Dev Middleware or Static Production SPA Fallback
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HaatFlow AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
