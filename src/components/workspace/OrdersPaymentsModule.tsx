import React, { useState } from 'react';
import { Printer, Plus, CheckCircle2 } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { createOrderSchema, formatBDT, trxIdSchema } from '../../lib/format';
import type { Order, PaymentMethod } from '../../types/haatflow';

const STATUS_FILTERS = ['All', 'New', 'Awaiting Payment', 'Verified', 'Packed', 'Dispatched', 'Delivered', 'Flagged-HITL', 'Returned'];

export const OrdersPaymentsModule: React.FC = () => {
  const { state, t, createOrder, verifyPayment, updateOrderStatus } = useHaatFlow();
  const [statusFilter, setStatusFilter] = useState('All');
  const [showNewForm, setShowNewForm] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState<string | null>(null);
  const [trxInput, setTrxInput] = useState('');
  const [trxMethod, setTrxMethod] = useState<PaymentMethod>('bKash');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState('');

  const [newOrder, setNewOrder] = useState({
    customer_name: '',
    phone: '',
    zone: 'Mirpur 10, Dhaka',
    sku: 'JMD-BLUE-01',
    qty: 1,
    payment_method: 'bKash' as PaymentMethod,
    trx_id: '',
  });

  const filtered = state.orders.filter((o) => statusFilter === 'All' || o.status === statusFilter);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createOrderSchema.safeParse({
      ...newOrder,
      qty: Number(newOrder.qty),
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    setFormError('');
    const res = await createOrder({
      ...parsed.data,
      seller_id: 'sel-nusrat-01',
      channel: 'WhatsApp',
      variant: 'Standard',
    });
    if (res.ok) {
      setShowNewForm(false);
      setNewOrder({ customer_name: '', phone: '', zone: 'Mirpur 10, Dhaka', sku: 'JMD-BLUE-01', qty: 1, payment_method: 'bKash', trx_id: '' });
    }
  };

  const handleVerifyTrx = async (orderId: string) => {
    const parsed = trxIdSchema.safeParse(trxInput);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid TrxID');
      return;
    }
    setFormError('');
    await verifyPayment(orderId, parsed.data, trxMethod);
    setVerifyTarget(null);
    setTrxInput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t('Create Validated Order', 'নতুন অর্ডার তৈরি করুন')}</span>
        </button>
      </div>

      {formError && <p className="text-xs font-semibold text-red-600">{formError}</p>}

      {showNewForm && (
        <form
          onSubmit={handleCreateOrder}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3"
        >
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('New Order (Validates BD Phone 01[3-9]XXXXXXXX & Stock Hold)', 'নতুন অর্ডার ফর্ম')}
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Customer Name"
              value={newOrder.customer_name}
              onChange={(e) => setNewOrder({ ...newOrder, customer_name: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              placeholder="BD Mobile (e.g. 01711223344)"
              value={newOrder.phone}
              onChange={(e) => setNewOrder({ ...newOrder, phone: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              placeholder="Delivery Zone"
              value={newOrder.zone}
              onChange={(e) => setNewOrder({ ...newOrder, zone: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <select
              value={newOrder.sku}
              onChange={(e) => setNewOrder({ ...newOrder, sku: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              {state.products.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.sku} — {p.name_en} ({formatBDT(p.price_bdt)})
                </option>
              ))}
            </select>
            <select
              value={newOrder.payment_method}
              onChange={(e) => setNewOrder({ ...newOrder, payment_method: e.target.value as PaymentMethod })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="bKash">bKash</option>
              <option value="Nagad">Nagad</option>
              <option value="Rocket">Rocket</option>
              <option value="COD">COD (Cash on Delivery)</option>
              <option value="Stripe Card">Stripe Card (Diaspora)</option>
            </select>
            <input
              placeholder="Optional TrxID (e.g. BKX884122A)"
              value={newOrder.trx_id}
              onChange={(e) => setNewOrder({ ...newOrder, trx_id: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white">
              Submit Order
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-stone-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Order ID</th>
              <th className="px-4 py-3 font-semibold">Buyer & Zone</th>
              <th className="px-4 py-3 font-semibold">Items</th>
              <th className="px-4 py-3 font-semibold">Payment & TrxID</th>
              <th className="px-4 py-3 font-semibold text-right">Total</th>
              <th className="px-4 py-3 font-semibold text-right">COD Risk</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                  <div>{o.id}</div>
                  <div className="text-[10px] text-slate-500">{o.channel}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900 dark:text-white">{o.customer_name}</div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {o.customer_phone_masked} · {o.zone}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {o.items_json.map((it, idx) => (
                    <div key={idx} className="text-slate-700 dark:text-slate-300">
                      {it.qty}x {it.sku} ({it.variant})
                    </div>
                  ))}
                </td>
                <td className="px-4 py-3 font-mono text-[11px]">
                  <div className="font-semibold">{o.payment_method} · {o.payment_status}</div>
                  {o.trx_id_masked && <div className="text-slate-500">Trx: {o.trx_id_masked}</div>}
                </td>
                <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                  {formatBDT(o.total_bdt)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  <span
                    className={
                      o.cod_risk_score >= 70
                        ? 'font-bold text-red-600 dark:text-red-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }
                  >
                    {o.cod_risk_score}/100
                  </span>
                </td>
                <td className="px-4 py-3 font-medium whitespace-nowrap">{o.status}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                  {o.payment_status !== 'Verified' && (
                    <button
                      type="button"
                      onClick={() => setVerifyTarget(o.id)}
                      className="rounded border border-emerald-700/40 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 dark:text-emerald-400"
                    >
                      Verify TrxID
                    </button>
                  )}
                  {o.status === 'Dispatched' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(o.id, 'Delivered')}
                      className="rounded border border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      Mark Delivered
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(o)}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                  >
                    <Printer className="h-3 w-3" />
                    <span>Invoice</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* TrxID Verification Drawer */}
      {verifyTarget && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30 flex flex-wrap items-center gap-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span className="text-xs font-semibold">Reconcile TrxID for {verifyTarget}:</span>
          <select
            value={trxMethod}
            onChange={(e) => setTrxMethod(e.target.value as PaymentMethod)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:bg-slate-900 dark:border-slate-700"
          >
            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
            <option value="Rocket">Rocket</option>
          </select>
          <input
            type="text"
            value={trxInput}
            onChange={(e) => setTrxInput(e.target.value)}
            placeholder="e.g. BKX771902K"
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono dark:bg-slate-900 dark:border-slate-700"
          />
          <button
            type="button"
            onClick={() => handleVerifyTrx(verifyTarget)}
            className="rounded bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Verify & Unlock
          </button>
          <button type="button" onClick={() => setVerifyTarget(null)} className="text-xs text-slate-500">
            Cancel
          </button>
        </div>
      )}

      {/* Printable Bilingual Invoice Preview */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h4 className="text-base font-bold">Nusrat&apos;s Jamdani &amp; Heritage Crafts</h4>
                <p className="text-xs text-slate-500">নুসরাতের জামদানি ও হেরিটেজ ক্রাফটস · Dhaka, Bangladesh</p>
              </div>
              <span className="font-mono text-xs font-bold">{invoiceOrder.id}</span>
            </div>
            <div className="my-4 space-y-1 text-xs">
              <p><strong>Buyer / ক্রেতা:</strong> {invoiceOrder.customer_name} ({invoiceOrder.customer_phone_masked})</p>
              <p><strong>Delivery Zone / এলাকা:</strong> {invoiceOrder.zone}</p>
              <p><strong>Payment / পেমেন্ট:</strong> {invoiceOrder.payment_method} ({invoiceOrder.payment_status}) {invoiceOrder.trx_id_masked ?? ''}</p>
            </div>
            <table className="w-full text-xs border-t border-b border-slate-200 py-2 dark:border-slate-800">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-1.5">Item</th>
                  <th className="py-1.5 text-right">Qty</th>
                  <th className="py-1.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoiceOrder.items_json.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-1.5">{it.name_en} / {it.name_bn}</td>
                    <td className="py-1.5 text-right font-mono">{it.qty}</td>
                    <td className="py-1.5 text-right font-mono">{formatBDT(it.unit_price_bdt * it.qty)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-1.5 text-slate-500">Delivery Fee / ডেলিভারি চার্জ</td>
                  <td />
                  <td className="py-1.5 text-right font-mono">{formatBDT(invoiceOrder.delivery_fee_bdt)}</td>
                </tr>
              </tbody>
            </table>
            <div className="mt-3 flex items-center justify-between text-sm font-bold">
              <span>Total / সর্বমোট</span>
              <span className="font-mono tabular-nums">{formatBDT(invoiceOrder.total_bdt)}</span>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white"
              >
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
