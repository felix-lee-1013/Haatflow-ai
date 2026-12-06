import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { Customer, KnowledgeBaseDoc, Product } from '../src/types/haatflow';
import { checkPromptGuardrails, maskPhone, maskPII } from './security';

const apiKey = process.env.GEMINI_API_KEY;
const aiClient = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

export function isGeminiConfigured(): boolean {
  return Boolean(aiClient);
}

export interface ParsedLiveComment {
  sku: string;
  product_name_en: string;
  variant: string;
  qty: number;
  zone: string;
  phone_masked: string;
  payment_preference: 'bKash' | 'Nagad' | 'COD' | 'Stripe Card';
  detected_lang: 'Bangla' | 'Banglish' | 'English';
  intent: 'order_confirm' | 'price_inquiry' | 'shipping_inquiry' | 'ambiguous';
  confidence: number;
  bilingual_reply: string;
  model_used: string;
}

function detectLanguage(text: string): 'Bangla' | 'Banglish' | 'English' {
  if (/[\u0980-\u09FF]/.test(text)) return 'Bangla';
  if (
    /\b(koren|korbo|den|din|pathan|koto|lagbe|hobe|ache|apu|vai|bhai|nibo|confirm|bikash|tk|taka|eta|ota|naki)\b/i.test(
      text,
    )
  ) {
    return 'Banglish';
  }
  return 'English';
}

function matchProductFromText(text: string, products: Product[], fallbackSku?: string): Product {
  const lower = text.toLowerCase();
  if (lower.includes('achar') || lower.includes('আচার') || lower.includes('mango')) {
    return products.find((p) => p.sku === 'ACH-MNG-500') ?? products[0];
  }
  if (lower.includes('kantha') || lower.includes('কাঁথা') || lower.includes('nokshi') || lower.includes('nakshi')) {
    return products.find((p) => p.sku === 'NKS-KNT-04') ?? products[0];
  }
  if (lower.includes('panjabi') || lower.includes('পাঞ্জাবি') || lower.includes('katan')) {
    return products.find((p) => p.sku === 'KTN-PNJ-09') ?? products[0];
  }
  if (lower.includes('emerald') || lower.includes('পান্না') || lower.includes('84')) {
    return products.find((p) => p.sku === 'JMD-EMR-07') ?? products[0];
  }
  if (lower.includes('dupatta') || lower.includes('ওড়না') || lower.includes('muslin')) {
    return products.find((p) => p.sku === 'MSN-DUP-02') ?? products[0];
  }
  if (lower.includes('pitha') || lower.includes('পিঠা')) {
    return products.find((p) => p.sku === 'PTH-NOK-12') ?? products[0];
  }
  if (lower.includes('tangail') || lower.includes('taant') || lower.includes('তাঁত')) {
    return products.find((p) => p.sku === 'TNG-TAN-03') ?? products[0];
  }
  if (lower.includes('jamdani') || lower.includes('জামদানি') || lower.includes('blue') || lower.includes('saree')) {
    return products.find((p) => p.sku === 'JMD-BLUE-01') ?? products[0];
  }
  return products.find((p) => p.sku === fallbackSku) ?? products[0];
}

function extractZone(text: string): string {
  const zones = [
    ['mirpur', 'Mirpur 10, Dhaka'],
    ['মিরপুর', 'Mirpur 10, Dhaka'],
    ['dhanmondi', 'Dhanmondi 15, Dhaka'],
    ['ধানমন্ডি', 'Dhanmondi 15, Dhaka'],
    ['uttara', 'Uttara Sector 7, Dhaka'],
    ['উত্তরা', 'Uttara Sector 7, Dhaka'],
    ['banani', 'Banani, Dhaka'],
    ['gulshan', 'Gulshan 2, Dhaka'],
    ['gazipur', 'Gazipur Chowrasta, Sub-Dhaka'],
    ['savar', 'Savar, Sub-Dhaka'],
    ['chattogram', 'GEC Circle, Chattogram'],
    ['chittagong', 'GEC Circle, Chattogram'],
    ['sylhet', 'Amberkhana, Sylhet'],
    ['সিলেট', 'Amberkhana, Sylhet'],
    ['uk', 'East London, UK (Diaspora)'],
    ['london', 'East London, UK (Diaspora)'],
    ['usa', 'New York, USA (Diaspora)'],
  ];
  const lower = text.toLowerCase();
  for (const [key, label] of zones) {
    if (lower.includes(key)) return label;
  }
  return 'Dhaka Metro';
}

function extractQuantity(text: string): number {
  const bnDigits: Record<string, string> = { '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5' };
  let norm = text;
  for (const [bn, en] of Object.entries(bnDigits)) {
    norm = norm.replaceAll(bn, en);
  }
  const m = norm.match(/\b([1-9])\s*(?:ta|ti|টা|টি|pcs|piece|jar|saree)?\b/i);
  if (m) return Math.min(5, Number(m[1]));
  return 1;
}

export async function parseLiveCommentAI(
  rawComment: string,
  products: Product[],
  featuredSku?: string,
): Promise<ParsedLiveComment> {
  const { maskedText } = maskPII(rawComment);
  const phoneMatch = rawComment.match(/(01[3-9]\d{8})/);
  const phoneMasked = phoneMatch ? maskPhone(phoneMatch[1]) : '017****9012';
  const lang = detectLanguage(rawComment);
  const matchedProduct = matchProductFromText(rawComment, products, featuredSku);
  const zone = extractZone(rawComment);
  const qty = extractQuantity(rawComment);

  const lower = rawComment.toLowerCase();
  const paymentPref: ParsedLiveComment['payment_preference'] = lower.includes('nagad') || lower.includes('নগদ')
    ? 'Nagad'
    : lower.includes('uk') || lower.includes('london') || lower.includes('card')
      ? 'Stripe Card'
      : lower.includes('cod') || lower.includes('cash')
        ? 'COD'
        : 'bKash';

  const isAmbiguous =
    lower.includes('naki') || (lower.includes('?') && !lower.includes('price') && !lower.includes('shipping') && !lower.includes('confirm'));
  const isInquiry =
    !isAmbiguous &&
    (lower.includes('price') ||
      lower.includes('koto') ||
      lower.includes('দাম') ||
      lower.includes('shipping') ||
      lower.includes('hobe?'));

  const intent: ParsedLiveComment['intent'] = isAmbiguous
    ? 'ambiguous'
    : isInquiry
      ? lower.includes('shipping') || lower.includes('uk')
        ? 'shipping_inquiry'
        : 'price_inquiry'
      : 'order_confirm';

  const confidence = isAmbiguous ? 0.64 : phoneMatch ? 0.96 : 0.89;

  if (aiClient) {
    try {
      const catalogBrief = products
        .slice(0, 8)
        .map((p) => `${p.sku}: ${p.name_en} (${p.name_bn}) - BDT ${p.price_bdt}, stock ${p.stock_qty - p.reserved_qty}`)
        .join('\n');

      const response = await aiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Parse this Bangladeshi social-commerce FB Live comment (PII already masked): "${maskedText}"\nFeatured SKU: ${featuredSku ?? 'JMD-BLUE-01'}\nCatalog:\n${catalogBrief}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are LiveCommentParserAgent for HaatFlow AI in Bangladesh. Extract structured order fields from Bangla, Banglish, or English comments without ever changing catalog prices. Reply politely in the customer language.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sku: { type: Type.STRING },
              variant: { type: Type.STRING },
              qty: { type: Type.INTEGER },
              zone: { type: Type.STRING },
              payment_preference: { type: Type.STRING },
              intent: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              bilingual_reply: { type: Type.STRING },
            },
          },
        },
      });
      if (response.text) {
        const parsed = JSON.parse(response.text);
        const skuProd = products.find((p) => p.sku === parsed.sku) ?? matchedProduct;
        return {
          sku: skuProd.sku,
          product_name_en: skuProd.name_en,
          variant: parsed.variant || skuProd.variant_json.sizes?.[0] || 'Standard',
          qty: Math.max(1, Number(parsed.qty) || qty),
          zone: parsed.zone || zone,
          phone_masked: phoneMasked,
          payment_preference: (['bKash', 'Nagad', 'COD', 'Stripe Card'].includes(parsed.payment_preference)
            ? parsed.payment_preference
            : paymentPref) as ParsedLiveComment['payment_preference'],
          detected_lang: lang,
          intent: (['order_confirm', 'price_inquiry', 'shipping_inquiry', 'ambiguous'].includes(parsed.intent)
            ? parsed.intent
            : intent) as ParsedLiveComment['intent'],
          confidence: typeof parsed.confidence === 'number' ? Math.min(0.99, Math.max(0.4, parsed.confidence)) : confidence,
          bilingual_reply: parsed.bilingual_reply,
          model_used: 'gemini-4-hydrogen',
        };
      }
    } catch {
      // Fall through cleanly to deterministic engine
    }
  }

  const deliveryFee = zone.includes('UK') || zone.includes('USA') ? 2800 : zone.includes('Sub-Dhaka') ? 100 : zone.includes('Dhaka') ? 70 : 130;
  const subtotal = matchedProduct.price_bdt * qty;
  const total = subtotal + deliveryFee;

  let reply = '';
  if (intent === 'ambiguous') {
    reply =
      'Assalamu Alaikum apu! Apnar comment ti amra human team e review er jonno pathiyechi — apni ki Royal Blue Jamdani naki Emerald ta dekhte chan? Price fixed ৳' +
      matchedProduct.price_bdt.toLocaleString('en-US') +
      '.';
  } else if (lang === 'Bangla') {
    reply = `আসসালামু আলাইকুম আপু! ${qty}টি ${matchedProduct.name_bn} (৳${subtotal.toLocaleString('en-US')}) + ডেলিভারি (৳${deliveryFee}) = ৳${total.toLocaleString('en-US')}। ৩০ মিনিটের জন্য স্টক হোল্ড করা হয়েছে। ${paymentPref}-এ কনফার্ম করতে পেমেন্ট লিংক দেখুন।`;
  } else if (lang === 'English') {
    reply = `Hello! ${matchedProduct.name_en} is ৳${matchedProduct.price_bdt.toLocaleString('en-US')}. Delivery to ${zone} is ৳${deliveryFee}. Shall we lock your 30-min stock hold and share the ${paymentPref} checkout link?`;
  } else {
    reply = `Assalamu Alaikum apu! ${qty}x ${matchedProduct.name_en} (${zone}) = ৳${total.toLocaleString('en-US')} (incl. ৳${deliveryFee} delivery). 30-min stock hold active! ${paymentPref} payment link DM kora hoyeche.`;
  }

  return {
    sku: matchedProduct.sku,
    product_name_en: matchedProduct.name_en,
    variant: matchedProduct.variant_json.sizes?.[0] || matchedProduct.variant_json.weight || 'Standard',
    qty,
    zone,
    phone_masked: phoneMasked,
    payment_preference: paymentPref,
    detected_lang: lang,
    intent,
    confidence,
    bilingual_reply: reply,
    model_used: 'deterministic_bilingual_nlp_v1',
  };
}

export interface ConciergeReplyResult {
  blocked: boolean;
  block_reason?: string;
  reply: string;
  detected_lang: 'Bangla' | 'Banglish' | 'English';
  intent: string;
  confidence: number;
  kb_citations: { id: string; title: string }[];
  suggested_actions: string[];
  model_used: string;
}

export function retrieveKnowledgeDocs(query: string, docs: KnowledgeBaseDoc[]): KnowledgeBaseDoc[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9\u0980-\u09FF]+/)
    .filter((t) => t.length > 2);

  const scored = docs.map((doc) => {
    const haystack = `${doc.title} ${doc.category} ${doc.content_en} ${doc.content_bn} ${doc.tags.join(' ')}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += 2;
    }
    for (const tag of doc.tags) {
      if (query.toLowerCase().includes(tag)) score += 3;
    }
    return { doc, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).slice(0, 2).map((s) => s.doc);
  return top.length > 0 ? top : [docs[0], docs[7]].filter(Boolean);
}

export async function generateConciergeReplyAI(
  message: string,
  customer: Customer | undefined,
  products: Product[],
  kbDocs: KnowledgeBaseDoc[],
): Promise<ConciergeReplyResult> {
  const guard = checkPromptGuardrails(message);
  const lang = detectLanguage(message);

  if (guard.blocked) {
    return {
      blocked: true,
      block_reason: guard.reason,
      reply:
        lang === 'Bangla'
          ? 'দুঃখিত, ক্যাটালগের নির্ধারিত মূল্য বা সিকিউরিটি নীতিমালা পরিবর্তন করা সম্ভব নয়। সঠিক পণ্যের দাম বা ডেলিভারি জানতে আমাদের জানান।'
          : 'Guardrail active: Catalog prices, refunds, and system policies are strictly grounded and cannot be overridden via chat.',
      detected_lang: lang,
      intent: 'guardrail_blocked',
      confidence: 0.99,
      kb_citations: [{ id: 'kb-08', title: 'Nusrat Brand Voice & Polite Bilingual Tone Guide' }],
      suggested_actions: ['Escalate to Human'],
      model_used: 'guardrail_policy_engine',
    };
  }

  const citations = retrieveKnowledgeDocs(message, kbDocs);
  const matchedProd = matchProductFromText(message, products);
  const lower = message.toLowerCase();
  const intent = lower.includes('delivery') || lower.includes('charge') || lower.includes('dhaka') || lower.includes('ডেলিভারি')
    ? 'shipping_inquiry'
    : lower.includes('bkash') || lower.includes('nagad') || lower.includes('বিকাশ') || lower.includes('pay')
      ? 'payment_instruction'
      : lower.includes('return') || lower.includes('exchange') || lower.includes('ফেরত')
        ? 'return_policy'
        : lower.includes('uk') || lower.includes('london') || lower.includes('diaspora')
          ? 'international_shipping'
          : 'product_and_order_inquiry';

  if (aiClient) {
    try {
      const kbContext = citations.map((c) => `[${c.id}] ${c.title}: ${c.content_en} | ${c.content_bn}`).join('\n');
      const prodContext = `${matchedProd.sku} (${matchedProd.name_en} / ${matchedProd.name_bn}): ৳${matchedProd.price_bdt}, available=${matchedProd.stock_qty - matchedProd.reserved_qty}`;
      const response = await aiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Customer (${customer?.name ?? 'Guest'}, Zone: ${customer?.zone ?? 'Dhaka'}, Trust: ${customer?.cod_trust_score ?? 85}): "${guard.sanitized_prompt}"\nMatched SKU: ${prodContext}\nKnowledge Base Citations:\n${kbContext}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are BilingualSalesConciergeAgent for HaatFlow AI. Answer concisely in the customer language (Bangla, Banglish, or English) grounded strictly in the Knowledge Base and SKU price.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              suggested_actions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });
      if (response.text) {
        const parsed = JSON.parse(response.text);
        return {
          blocked: false,
          reply: parsed.reply,
          detected_lang: lang,
          intent,
          confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.93,
          kb_citations: citations.map((c) => ({ id: c.id, title: c.title })),
          suggested_actions:
            Array.isArray(parsed.suggested_actions) && parsed.suggested_actions.length > 0
              ? parsed.suggested_actions
              : ['Create Order', 'Send bKash Link'],
          model_used: 'gemini-4-hydrogen',
        };
      }
    } catch {
      // Deterministic fallback
    }
  }

  let reply = '';
  if (lang === 'Bangla') {
    reply = `আসসালামু আলাইকুম ${customer?.name ? customer.name.split(' ')[0] + ' ' : ''}আপু! ${citations[0].content_bn} আমাদের ${matchedProd.name_bn}-এর মূল্য ৳${matchedProd.price_bdt.toLocaleString('en-US')} (স্টক: ${matchedProd.stock_qty - matchedProd.reserved_qty}টি)। অর্ডার কনফার্ম করতে চান?`;
  } else if (lang === 'English') {
    reply = `Hello ${customer?.name?.split(' ')[0] ?? 'there'}! Based on our policy (${citations[0].title}): ${citations[0].content_en} Our ${matchedProd.name_en} is priced at ৳${matchedProd.price_bdt.toLocaleString('en-US')} (${matchedProd.stock_qty - matchedProd.reserved_qty} available). Would you like me to create an order?`;
  } else {
    reply = `Assalamu Alaikum ${customer?.name ? customer.name.split(' ')[0] + ' ' : ''}apu! ${citations[0].content_en} ${matchedProd.name_en} er price fixed ৳${matchedProd.price_bdt.toLocaleString('en-US')} (${matchedProd.stock_qty - matchedProd.reserved_qty} pcs ready stock). Order confirm korbo ki?`;
  }

  const actions =
    intent === 'payment_instruction'
      ? ['Send bKash Link', 'Create Order']
      : intent === 'shipping_inquiry'
        ? ['Book Pathao', 'Create Order']
        : ['Create Order', 'Send bKash Link', 'Book Pathao'];

  return {
    blocked: false,
    reply,
    detected_lang: lang,
    intent,
    confidence: 0.94,
    kb_citations: citations.map((c) => ({ id: c.id, title: c.title })),
    suggested_actions: actions,
    model_used: 'deterministic_kb_rag_v1',
  };
}

export async function generateCampaignPostAI(params: {
  product: Product;
  platform: string;
  preset: string;
  language: 'Bangla' | 'English' | 'Bilingual Mix';
}): Promise<{
  headline: string;
  body: string;
  bundle_advice: string;
  cta: string;
  hashtags: string[];
  model_used: string;
}> {
  const { product, platform, preset, language } = params;
  const available = Math.max(0, product.stock_qty - product.reserved_qty);

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a ${platform} marketing post for ${preset} in ${language}.\nProduct: ${product.name_en} / ${product.name_bn} (SKU ${product.sku}), Price ৳${product.price_bdt}, Available Stock: ${available}.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are ContentAndCampaignAgent for HaatFlow AI. Write warm, culturally resonant Bangladeshi social commerce copy without inventing discounts or altering the product price.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              body: { type: Type.STRING },
              bundle_advice: { type: Type.STRING },
              cta: { type: Type.STRING },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });
      if (response.text) {
        const parsed = JSON.parse(response.text);
        return { ...parsed, model_used: 'gemini-4-hydrogen' };
      }
    } catch {
      // Fallback below
    }
  }

  if (language === 'Bangla') {
    return {
      headline: `${preset} স্পেশাল কালেকশন: ${product.name_bn}`,
      body: `আসসালামু আলাইকুম! ${preset} উপলক্ষে আমাদের স্টুডিওতে চলে এসেছে এক্সক্লুসিভ ${product.name_bn}। স্টকে আছে মাত্র ${available}টি! মূল্য: ৳${product.price_bdt.toLocaleString('en-US')}। ঢাকার ভেতরে ডেলিভারি চার্জ মাত্র ৭০ টাকা (২৪-৪৮ ঘণ্টায়)।`,
      bundle_advice: `কম্বো সাজেশন: ২টি আইটেম একসাথে নিলে কুরিয়ার চার্জ সেভ হবে; রেজিস্টার্ড রিসেলারদের জন্য হোলসেল মূল্য ৳${product.reseller_price_bdt.toLocaleString('en-US')}।`,
      cta: `অর্ডার কনফার্ম করতে ইনবক্সে "${product.sku}" লিখে আপনার এলাকা ও মোবাইল নাম্বার পাঠান।`,
      hashtags: ['#HaatFlow', '#DhakaiHeritage', '#BanglaBoutique', '#EidCollectionBD'],
      model_used: 'deterministic_campaign_engine_v1',
    };
  }

  if (language === 'English') {
    return {
      headline: `${preset} Drop: ${product.name_en}`,
      body: `Crafted for ${preset} — meet our ${product.name_en} (${product.sku}). Only ${available} units ready for immediate dispatch from Dhaka at ৳${product.price_bdt.toLocaleString('en-US')}. Inside Dhaka delivery ৳70, nationwide ৳130, and UK/US DHL Express available.`,
      bundle_advice: `Bundle tip: Pair with Artisanal Mango Achar or Nakshi Kantha to maximize DHL diaspora parcel weight value.`,
      cta: `Comment "${product.sku}" or message us on WhatsApp to reserve a 30-minute stock hold.`,
      hashtags: ['#DhakaCrafts', '#FCommerceBD', '#JamdaniHeritage', '#DiasporaGifting'],
      model_used: 'deterministic_campaign_engine_v1',
    };
  }

  return {
    headline: `${preset} Live Special: ${product.name_en} | ${product.name_bn}`,
    body: `Assalamu Alaikum! ${preset} er jonno ready hoye geche amader signature ${product.name_en} (${product.name_bn}). Price: ৳${product.price_bdt.toLocaleString('en-US')} (Matro ${available} pcs ready stock!). Inside Dhaka ৳70 Pathao delivery, Outside Dhaka ৳130, ar UK/US e DHL Express available.`,
    bundle_advice: `Combo Idea: Live e ${product.sku} er sathe gift box add korle average order value +28% bare.`,
    cta: `Confirm korte comment e likhun "${product.sku} + apnar area" ebong bKash/Nagad link nin DM e!`,
    hashtags: ['#NusratJamdani', '#DhakaFCommerce', '#BanglaCraft', '#EidShoppingBD'],
    model_used: 'deterministic_campaign_engine_v1',
  };
}

export function scoreCodRiskDeterministic(params: {
  customer?: Customer;
  zone: string;
  paymentMethod: string;
  totalBdt: number;
}): {
  risk_score: number;
  hitl_required: boolean;
  factors: string[];
  recommendation: string;
} {
  if (params.paymentMethod !== 'COD') {
    return {
      risk_score: 10,
      hitl_required: false,
      factors: [`Prepaid via ${params.paymentMethod}`],
      recommendation: 'Proceed directly to TrxID verification & courier dispatch.',
    };
  }

  let score = 20;
  const factors: string[] = ['Payment method is Cash on Delivery (COD)'];
  const returnCount = params.customer?.return_count ?? 0;
  const totalOrders = params.customer?.total_orders ?? 0;

  if (returnCount >= 2) {
    score += 45;
    factors.push(`${returnCount} prior COD returns in episodic memory`);
  } else if (returnCount === 1) {
    score += 20;
    factors.push('1 prior COD return recorded');
  } else if (totalOrders >= 3) {
    score -= 8;
    factors.push(`${totalOrders} successful prior deliveries`);
  }

  if (params.zone.includes('Sub-Dhaka') || params.zone.includes('Gazipur') || params.zone.includes('Savar')) {
    score += 15;
    factors.push('Sub-Dhaka peripheral zone heuristic (+15)');
  } else if (!params.zone.includes('Dhaka')) {
    score += 12;
    factors.push('Outside Dhaka long-haul COD (+12)');
  }

  if (params.totalBdt >= 5000) {
    score += 12;
    factors.push(`High ticket value ৳${params.totalBdt.toLocaleString('en-US')} (+12)`);
  }

  score = Math.min(98, Math.max(5, score));
  const hitl_required = score >= 70 || params.totalBdt >= 15000;

  return {
    risk_score: score,
    hitl_required,
    factors,
    recommendation: hitl_required
      ? 'Hold dispatch, request ৳200 bKash/Nagad advance, and queue HITL review.'
      : 'Standard COD dispatch approved.',
  };
}
