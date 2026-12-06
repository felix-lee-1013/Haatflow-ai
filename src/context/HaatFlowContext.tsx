import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createInitialSeedState } from '../data/seedData';
import type {
  CourierName,
  HaatFlowState,
  LanguageMode,
  Message,
  OrderStatus,
  PaymentMethod,
} from '../types/haatflow';

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'warning' | 'error' | 'info';
}

interface HaatFlowContextValue {
  state: HaatFlowState;
  loading: boolean;
  lang: LanguageMode;
  setLang: (lang: LanguageMode) => void;
  t: (en: string, bn: string) => string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeRole: 'seller' | 'admin';
  setActiveRole: (role: 'seller' | 'admin') => void;
  activeSellerId: string;
  setActiveSellerId: (id: string) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  refreshState: () => Promise<void>;
  resetDemo: () => Promise<void>;
  parseLiveComment: (payload: { comment: string; featured_sku?: string; customer_name?: string; auto_order?: boolean }) => Promise<any>;
  sendConciergeMessage: (payload: { message: string; customer_id: string; channel: Message['channel'] }) => Promise<any>;
  generateCampaignPost: (payload: { sku: string; platform: string; preset: string; language: 'Bangla' | 'English' | 'Bilingual Mix' }) => Promise<any>;
  createOrder: (payload: any) => Promise<any>;
  verifyPayment: (orderId: string, trxId: string, method: PaymentMethod) => Promise<any>;
  bookCourier: (orderId: string, courier: CourierName) => Promise<any>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<any>;
  addProduct: (payload: any) => Promise<any>;
  addKnowledgeDoc: (payload: any) => Promise<any>;
  toggleWorkflow: (ruleId: string) => Promise<void>;
  testRunWorkflow: (ruleId: string) => Promise<any>;
  resolveHitl: (itemId: string, decision: 'approved' | 'rejected') => Promise<void>;
  approveResellerPayout: (resellerId: string) => Promise<void>;
  toggleFeatureFlag: (key: string) => Promise<void>;
  verifyAuditChain: () => Promise<{ valid: boolean; checked_count: number; broken_at_id?: string }>;
  testGuardrail: (text: string) => Promise<any>;
  redactPii: (text: string) => Promise<any>;
  exportDataSubject: (customerId: string) => Promise<any>;
  anonymizeDataSubject: (customerId: string) => Promise<void>;
}

const HaatFlowContext = createContext<HaatFlowContextValue | null>(null);

export const HaatFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<HaatFlowState>(() => createInitialSeedState());
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<LanguageMode>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeRole, setActiveRole] = useState<'seller' | 'admin'>('seller');
  const [activeSellerId, setActiveSellerId] = useState<string>('sel-nusrat-01');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((title: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  }, []);

  const t = useCallback((en: string, bn: string) => (lang === 'bn' ? bn : en), [lang]);

  const refreshState = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = (await res.json()) as HaatFlowState;
        setState(data);
      }
    } catch {
      // Fallback already hydrated
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const resetDemo = useCallback(async () => {
    const res = await fetch('/api/state/reset', { method: 'POST' });
    if (res.ok) {
      setState(await res.json());
      pushToast(t('Demo state reset to initial ecosystem seed.', 'ডেমো স্টেট পুনরায় সেট করা হয়েছে।'), 'info');
    }
  }, [pushToast, t]);

  const parseLiveComment = useCallback(
    async (payload: { comment: string; featured_sku?: string; customer_name?: string; auto_order?: boolean }) => {
      const res = await fetch('/api/functions/ai-orchestrator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'parse_live_comment', payload }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      return data;
    },
    [],
  );

  const sendConciergeMessage = useCallback(
    async (payload: { message: string; customer_id: string; channel: Message['channel'] }) => {
      const res = await fetch('/api/functions/ai-orchestrator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'concierge_reply', payload }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      if (data.result?.blocked) {
        pushToast(data.result.block_reason || 'Guardrail triggered', 'warning');
      }
      return data;
    },
    [pushToast],
  );

  const generateCampaignPost = useCallback(
    async (payload: { sku: string; platform: string; preset: string; language: 'Bangla' | 'English' | 'Bilingual Mix' }) => {
      const res = await fetch('/api/functions/ai-orchestrator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_post', payload }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast(t('Bilingual campaign copy generated.', 'দ্বিভাষিক ক্যাম্পেইন তৈরি হয়েছে।'));
      return data.post;
    },
    [pushToast, t],
  );

  const createOrder = useCallback(
    async (payload: any) => {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      if (!res.ok) {
        pushToast(data.error || 'Could not create order', 'error');
      } else if (data.hitl_item) {
        pushToast(`Order ${data.order.id} flagged for HITL advance gate.`, 'warning');
      } else {
        pushToast(`Order ${data.order.id} created & stock reserved.`);
      }
      return data;
    },
    [pushToast],
  );

  const verifyPayment = useCallback(
    async (orderId: string, trxId: string, method: PaymentMethod) => {
      const res = await fetch(`/api/orders/${orderId}/verify-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trx_id: trxId, method }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      if (!res.ok) {
        pushToast(data.error || 'Payment verification failed', 'error');
      } else {
        pushToast(`TrxID verified for ${orderId}.`);
      }
      return data;
    },
    [pushToast],
  );

  const bookCourier = useCallback(
    async (orderId: string, courier: CourierName) => {
      const res = await fetch(`/api/orders/${orderId}/book-courier`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courier }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      if (!res.ok) {
        pushToast(data.error || 'Courier booking failed', 'error');
      } else {
        pushToast(`${courier} booked: ${data.order.tracking_code}`);
      }
      return data;
    },
    [pushToast],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast(`Order ${orderId} marked ${status}.`);
      return data;
    },
    [pushToast],
  );

  const addProduct = useCallback(
    async (payload: any) => {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast(`Added SKU ${payload.sku} to inventory.`);
      return data;
    },
    [pushToast],
  );

  const addKnowledgeDoc = useCallback(
    async (payload: any) => {
      const res = await fetch('/api/kb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast('Added policy to Semantic Knowledge Base.');
      return data;
    },
    [pushToast],
  );

  const toggleWorkflow = useCallback(
    async (ruleId: string) => {
      const res = await fetch(`/api/workflows/${ruleId}/toggle`, { method: 'POST' });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast('Workflow automation status updated.');
    },
    [pushToast],
  );

  const testRunWorkflow = useCallback(
    async (ruleId: string) => {
      const res = await fetch(`/api/workflows/${ruleId}/test`, { method: 'POST' });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast(`Executed "${data.run?.workflow_name}" & logged to /audit.`);
      return data.run;
    },
    [pushToast],
  );

  const resolveHitl = useCallback(
    async (itemId: string, decision: 'approved' | 'rejected') => {
      const res = await fetch(`/api/hitl/${itemId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast(`HITL item ${decision}.`, decision === 'approved' ? 'success' : 'warning');
    },
    [pushToast],
  );

  const approveResellerPayout = useCallback(
    async (resellerId: string) => {
      const res = await fetch(`/api/resellers/${resellerId}/payout`, { method: 'POST' });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast(`Reseller payout settled for ${data.reseller?.name}.`);
    },
    [pushToast],
  );

  const toggleFeatureFlag = useCallback(
    async (key: string) => {
      const res = await fetch(`/api/feature-flags/${key}/toggle`, { method: 'POST' });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast(`Feature flag "${key}" updated.`);
    },
    [pushToast],
  );

  const verifyAuditChain = useCallback(async () => {
    const res = await fetch('/api/audit/verify', { method: 'POST' });
    const data = await res.json();
    pushToast(
      data.valid
        ? `SHA-256 chain verified across ${data.checked_count} immutable entries.`
        : `Hash chain mismatch at ${data.broken_at_id}!`,
      data.valid ? 'success' : 'error',
    );
    return data;
  }, [pushToast]);

  const testGuardrail = useCallback(async (text: string) => {
    const res = await fetch('/api/functions/ai-orchestrator', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test_guardrail', payload: { text } }),
    });
    const data = await res.json();
    if (data.state) setState(data.state);
    return data;
  }, []);

  const redactPii = useCallback(async (text: string) => {
    const res = await fetch('/api/security/redact-pii', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    return res.json();
  }, []);

  const exportDataSubject = useCallback(
    async (customerId: string) => {
      const res = await fetch(`/api/privacy/customers/${customerId}/export`);
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast('Generated BD-Sovereign DSAR JSON export.');
      return data.bundle;
    },
    [pushToast],
  );

  const anonymizeDataSubject = useCallback(
    async (customerId: string) => {
      const res = await fetch(`/api/privacy/customers/${customerId}/anonymize`, { method: 'POST' });
      const data = await res.json();
      if (data.state) setState(data.state);
      pushToast('Customer PII anonymized across orders & episodic memory.', 'warning');
    },
    [pushToast],
  );

  return (
    <HaatFlowContext.Provider
      value={{
        state,
        loading,
        lang,
        setLang,
        t,
        theme,
        toggleTheme,
        activeRole,
        setActiveRole,
        activeSellerId,
        setActiveSellerId,
        toasts,
        pushToast,
        dismissToast,
        refreshState,
        resetDemo,
        parseLiveComment,
        sendConciergeMessage,
        generateCampaignPost,
        createOrder,
        verifyPayment,
        bookCourier,
        updateOrderStatus,
        addProduct,
        addKnowledgeDoc,
        toggleWorkflow,
        testRunWorkflow,
        resolveHitl,
        approveResellerPayout,
        toggleFeatureFlag,
        verifyAuditChain,
        testGuardrail,
        redactPii,
        exportDataSubject,
        anonymizeDataSubject,
      }}
    >
      {children}
    </HaatFlowContext.Provider>
  );
};

export function useHaatFlow() {
  const ctx = useContext(HaatFlowContext);
  if (!ctx) throw new Error('useHaatFlow must be used inside HaatFlowProvider');
  return ctx;
}
