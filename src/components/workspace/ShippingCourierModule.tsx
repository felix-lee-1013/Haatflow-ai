import React, { useState } from 'react';
import { Truck, Printer } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { formatBDT } from '../../lib/format';
import type { CourierName, Order } from '../../types/haatflow';

const COURIER_PRESETS: { name: CourierName; zone: string; fee: number; sla: string }[] = [
  { name: 'Pathao', zone: 'Inside Dhaka', fee: 70, sla: '24 hrs' },
  { name: 'Steadfast', zone: 'Inside / Outside Dhaka', fee: 70, sla: '24–72 hrs' },
  { name: 'RedX', zone: 'Sub-Dhaka (Gazipur/Savar)', fee: 100, sla: '24–48 hrs' },
  { name: 'Sundarban', zone: 'Nationwide Hub', fee: 130, sla: '2–4 days' },
  { name: 'DHL Diaspora', zone: 'UK / US / UAE', fee: 2800, sla: '5–7 days' },
];

export const ShippingCourierModule: React.FC = () => {
  const { state, t, bookCourier } = useHaatFlow();
  const [selectedCourierMap, setSelectedCourierMap] = useState<Record<string, CourierName>>({});
  const [packingSlip, setPackingSlip] = useState<Order | null>(null);

  const readyToShip = state.orders.filter((o) => !o.tracking_code && o.status !== 'Returned');
  const activeShipments = state.orders.filter((o) => Boolean(o.tracking_code));

  const getRecommendedCourier = (zone: string): CourierName => {
    if (zone.includes('UK') || zone.includes('USA') || zone.includes('UAE')) return 'DHL Diaspora';
    if (zone.includes('Sub-Dhaka') || zone.includes('Gazipur') || zone.includes('Savar')) return 'RedX';
    if (zone.includes('Dhaka')) return 'Pathao';
    return 'Steadfast';
  };

  const codRemittanceTotal = activeShipments
    .filter((o) => o.payment_method === 'COD' && o.status === 'Delivered')
    .reduce((s, o) => s + (o.total_bdt - o.delivery_fee_bdt), 0);

  return (
    <div className="space-y-6">
      {/* Courier Rate Presets */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {COURIER_PRESETS.map((c) => (
          <div key={c.name} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span>{c.name}</span>
              <span className="font-mono text-emerald-800 dark:text-emerald-400">{formatBDT(c.fee)}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{c.zone}</p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">SLA: {c.sla}</p>
          </div>
        ))}
      </div>

      {/* Ready to Book Queue */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('Dispatch Booking Queue', 'কুরিয়ার বুকিং কিউ')}
            </h3>
            <p className="text-xs text-slate-500">
              {t('LogisticsAndResellerOpsAgent recommends optimal courier by zone & SLA.', 'এলাকা ও SLA অনুযায়ী সেরা কুরিয়ার নির্বাচন।')}
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500">{readyToShip.length} unbooked</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-3">Order</th>
                <th className="py-2 pr-3">Recipient & Zone</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Recommended Courier</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {readyToShip.map((o) => {
                const chosen = selectedCourierMap[o.id] ?? getRecommendedCourier(o.zone);
                return (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold">{o.id}</td>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium">{o.customer_name}</div>
                      <div className="text-[11px] text-slate-500">{o.zone}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-medium">{o.status}</td>
                    <td className="py-2.5 pr-3">
                      <select
                        value={chosen}
                        onChange={(e) => setSelectedCourierMap({ ...selectedCourierMap, [o.id]: e.target.value as CourierName })}
                        className="rounded border border-slate-300 bg-stone-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        {COURIER_PRESETS.map((cp) => (
                          <option key={cp.name} value={cp.name}>
                            {cp.name} ({formatBDT(cp.fee)})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => bookCourier(o.id, chosen)}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-800 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-900"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        <span>Book &amp; Track</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Shipments & Remittance */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('Active Courier Manifests & COD Remittance Ledger', 'সক্রিয় কুরিয়ার ম্যানিফেস্ট ও COD রেমিট্যান্স')}
          </h3>
          <span className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-400 tabular-nums">
            COD Remittance Ready: {formatBDT(codRemittanceTotal)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-3">Tracking ID</th>
                <th className="py-2 pr-3">Order & Courier</th>
                <th className="py-2 pr-3">Zone</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3 text-right">COD Collect</th>
                <th className="py-2 text-right">Slip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeShipments.map((o) => (
                <tr key={o.id}>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-emerald-800 dark:text-emerald-400">
                    {o.tracking_code}
                  </td>
                  <td className="py-2.5 pr-3">
                    {o.id} · {o.courier_name}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{o.zone}</td>
                  <td className="py-2.5 pr-3">{o.status}</td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums">
                    {o.payment_method === 'COD' ? formatBDT(o.total_bdt) : '৳0 (Prepaid)'}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => setPackingSlip(o)}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-100 dark:border-slate-700"
                    >
                      <Printer className="h-3 w-3" />
                      <span>Packing Slip</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {packingSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-xs text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <h4 className="text-base font-bold">Bilingual Packing Slip / প্যাকিং স্লিপ</h4>
            <p className="font-mono text-emerald-800 dark:text-emerald-400 mt-1">
              {packingSlip.courier_name} · {packingSlip.tracking_code}
            </p>
            <div className="my-3 space-y-1 border-y border-slate-200 py-3 dark:border-slate-800">
              <p><strong>Order:</strong> {packingSlip.id}</p>
              <p><strong>To / প্রাপক:</strong> {packingSlip.customer_name} ({packingSlip.customer_phone_masked})</p>
              <p><strong>Zone / ঠিকানা:</strong> {packingSlip.zone}</p>
              <p><strong>Items:</strong> {packingSlip.items_json.map((i) => `${i.qty}x ${i.name_en}`).join(', ')}</p>
              <p><strong>Cash to Collect:</strong> {packingSlip.payment_method === 'COD' ? formatBDT(packingSlip.total_bdt) : '৳0 (PAID)'}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => window.print()} className="rounded bg-emerald-800 px-3 py-1.5 font-semibold text-white">
                Print
              </button>
              <button type="button" onClick={() => setPackingSlip(null)} className="rounded border border-slate-300 px-3 py-1.5 font-semibold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
