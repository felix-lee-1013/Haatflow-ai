import React, { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useHaatFlow } from '../../context/HaatFlowContext';
import { createProductSchema, formatBDT } from '../../lib/format';

export const InventoryModule: React.FC<{ onGeneratePostForSku?: (sku: string) => void }> = ({
  onGeneratePostForSku,
}) => {
  const { state, t, addProduct, pushToast } = useHaatFlow();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    sku: '',
    name_en: '',
    name_bn: '',
    category: 'Jamdani Saree',
    stock_qty: 15,
    reorder_threshold: 5,
    cost_bdt: 1500,
    price_bdt: 2800,
    reseller_price_bdt: 2250,
  });
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = state.products.filter((p) =>
    `${p.sku} ${p.name_en} ${p.name_bn} ${p.category}`.toLowerCase().includes(search.toLowerCase()),
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createProductSchema.safeParse({
      ...form,
      stock_qty: Number(form.stock_qty),
      reorder_threshold: Number(form.reorder_threshold),
      cost_bdt: Number(form.cost_bdt),
      price_bdt: Number(form.price_bdt),
      reseller_price_bdt: Number(form.reseller_price_bdt),
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Validation error');
      return;
    }
    if (state.products.some((p) => p.sku.toLowerCase() === form.sku.trim().toLowerCase())) {
      setErrorMsg('SKU must be unique.');
      return;
    }
    setErrorMsg('');
    await addProduct(parsed.data);
    setShowAdd(false);
    setForm({
      sku: '',
      name_en: '',
      name_bn: '',
      category: 'Jamdani Saree',
      stock_qty: 15,
      reorder_threshold: 5,
      cost_bdt: 1500,
      price_bdt: 2800,
      reseller_price_bdt: 2250,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('Filter SKU, English or Bangla name...', 'SKU বা পণ্যের নাম দিয়ে খুঁজুন...')}
          className="w-full sm:w-80 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t('Add New SKU', 'নতুন SKU যোগ করুন')}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3"
        >
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('New Catalog SKU (Zod Validated)', 'নতুন ক্যাটালগ SKU')}
          </h4>
          {errorMsg && <p className="text-xs font-medium text-red-600">{errorMsg}</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="SKU (e.g. JMD-RED-10)"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              placeholder="English Name"
              value={form.name_en}
              onChange={(e) => setForm({ ...form, name_en: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              placeholder="Bangla Name (বাংলা নাম)"
              value={form.name_bn}
              onChange={(e) => setForm({ ...form, name_bn: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="number"
              placeholder="Stock Qty"
              value={form.stock_qty}
              onChange={(e) => setForm({ ...form, stock_qty: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="number"
              placeholder="Retail Price BDT"
              value={form.price_bdt}
              onChange={(e) => setForm({ ...form, price_bdt: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              type="number"
              placeholder="Reseller Price BDT"
              value={form.reseller_price_bdt}
              onChange={(e) => setForm({ ...form, reseller_price_bdt: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white">
              {t('Save SKU', 'সংরক্ষণ করুন')}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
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
              <th className="px-4 py-3 font-semibold">SKU</th>
              <th className="px-4 py-3 font-semibold">Product (EN / বাংলা)</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold text-right">Avail / Held</th>
              <th className="px-4 py-3 font-semibold text-right">Retail</th>
              <th className="px-4 py-3 font-semibold text-right">Reseller</th>
              <th className="px-4 py-3 font-semibold text-right">Margin</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((p) => {
              const avail = Math.max(0, p.stock_qty - p.reserved_qty);
              const lowStock = avail <= p.reorder_threshold;
              const marginPct = Math.round(((p.price_bdt - p.cost_bdt) / p.price_bdt) * 100);
              return (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {p.sku}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900 dark:text-white">{p.name_en}</div>
                    <div className="text-[11px] text-slate-500">{p.name_bn}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{p.category}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span className={lowStock ? 'font-bold text-amber-700 dark:text-amber-400' : ''}>
                      {avail} avail
                    </span>
                    <span className="text-slate-400"> · {p.reserved_qty} held</span>
                    {lowStock && <div className="text-[10px] text-amber-700 dark:text-amber-400">Low Stock</div>}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                    {formatBDT(p.price_bdt)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {formatBDT(p.reseller_price_bdt)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {marginPct}%
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        if (onGeneratePostForSku) onGeneratePostForSku(p.sku);
                        else pushToast(`Selected ${p.sku} for AI Campaign Studio.`);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-emerald-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>AI Post</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
