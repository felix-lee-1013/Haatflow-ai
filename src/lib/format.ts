import { z } from 'zod';

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatUSD(bdtAmount: number): string {
  const usd = bdtAmount / 120;
  return `$${usd.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatShortTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

export function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

export const createOrderSchema = z.object({
  customer_name: z.string().min(2, 'Customer name is required'),
  phone: z.string().regex(BD_PHONE_REGEX, 'Valid BD mobile required (013-019XXXXXXXX)'),
  zone: z.string().min(2, 'Delivery zone is required'),
  sku: z.string().min(2, 'Select a product SKU'),
  qty: z.number().int().min(1).max(20),
  payment_method: z.enum(['bKash', 'Nagad', 'Rocket', 'COD', 'Stripe Card']),
  trx_id: z.string().optional(),
});

export const createProductSchema = z
  .object({
    sku: z.string().min(3, 'SKU must be at least 3 chars'),
    name_en: z.string().min(2, 'English product name required'),
    name_bn: z.string().min(2, 'Bangla product name required'),
    category: z.string().min(2),
    stock_qty: z.number().int().min(0),
    reorder_threshold: z.number().int().min(1),
    cost_bdt: z.number().positive(),
    price_bdt: z.number().positive(),
    reseller_price_bdt: z.number().positive(),
  })
  .refine((d) => d.price_bdt >= d.reseller_price_bdt, {
    message: 'Retail price must be >= reseller wholesale price',
    path: ['reseller_price_bdt'],
  });

export const trxIdSchema = z
  .string()
  .trim()
  .min(6, 'TrxID must be 6–14 characters')
  .max(16, 'TrxID too long')
  .regex(/^[A-Za-z0-9]+$/, 'Alphanumeric TrxID only');
