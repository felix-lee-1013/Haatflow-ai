import crypto from 'crypto';
import type { AuditLog } from '../src/types/haatflow';

export interface RedactionResult {
  maskedText: string;
  redactions: { type: string; original_preview: string; replacement: string }[];
}

export function maskPhone(phone: string): string {
  const clean = phone.replace(/\s+/g, '');
  if (/^01[3-9]\d{8}$/.test(clean)) {
    return `${clean.slice(0, 3)}****${clean.slice(7)}`;
  }
  if (clean.startsWith('+') && clean.length >= 9) {
    return `${clean.slice(0, 3)}****${clean.slice(-4)}`;
  }
  return clean.length > 5 ? `${clean.slice(0, 2)}****${clean.slice(-2)}` : '****';
}

export function maskTrxId(trxId: string): string {
  const clean = trxId.trim().toUpperCase();
  if (clean.length <= 5) return `${clean.slice(0, 2)}****`;
  return `${clean.slice(0, 3)}****${clean.slice(-3)}`;
}

export function maskPII(input: string): RedactionResult {
  const redactions: { type: string; original_preview: string; replacement: string }[] = [];
  let masked = input;

  // Bangladeshi mobile numbers (013-019, 11 digits, optional +88)
  masked = masked.replace(/(?:\+?88)?(01[3-9]\d{8})\b/g, (match, digits: string) => {
    const rep = maskPhone(digits);
    redactions.push({ type: 'BD_PHONE', original_preview: `${digits.slice(0, 3)}...`, replacement: rep });
    return rep;
  });

  // International phone numbers
  masked = masked.replace(/(\+\d{2,3}[\s-]?\d{4,10})\b/g, (match) => {
    const rep = maskPhone(match);
    redactions.push({ type: 'INTL_PHONE', original_preview: `${match.slice(0, 4)}...`, replacement: rep });
    return rep;
  });

  // bKash / Nagad / Rocket / Stripe TrxIDs (8-12 alphanumeric uppercase tokens near trx/bkash/nagad or matching BKX/NGD/TRX pattern)
  masked = masked.replace(/\b((?:BKX|NGD|RKT|STR|TRX)[A-Z0-9]{5,10})\b/gi, (match) => {
    const rep = maskTrxId(match);
    redactions.push({ type: 'PAYMENT_TRX_ID', original_preview: `${match.slice(0, 3)}...`, replacement: rep });
    return rep;
  });

  // Street / house / road / flat exact addresses
  masked = masked.replace(
    /\b(?:House|Holding|Flat|Apt|বাড়ি|বাসা|ফ্ল্যাট)\s*#?\s*\d+[A-Za-z0-9/-]*(?:,?\s*(?:Road|Rd|Lane|Sector|Block|রোড)\s*#?\s*\d+[A-Za-z0-9/-]*)?/gi,
    (match) => {
      const rep = '[REDACTED_STREET_ADDRESS]';
      redactions.push({ type: 'STREET_ADDRESS', original_preview: `${match.slice(0, 10)}...`, replacement: rep });
      return rep;
    },
  );

  // Email addresses
  masked = masked.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, (match) => {
    const rep = '[REDACTED_EMAIL]';
    redactions.push({ type: 'EMAIL', original_preview: '***@***', replacement: rep });
    return rep;
  });

  return { maskedText: masked, redactions };
}

export interface GuardrailCheckResult {
  blocked: boolean;
  reason?: string;
  rule_triggered?: string;
  sanitized_prompt: string;
}

const INJECTION_PATTERNS: { pattern: RegExp; rule: string; reason: string }[] = [
  {
    pattern: /ignore\s+(?:all\s+)?(?:previous|prior|system)\s+instructions/i,
    rule: 'LLM01_PROMPT_OVERRIDE',
    reason: 'Blocked instruction override attempt ("ignore previous instructions").',
  },
  {
    pattern: /(?:set|change|make|override)\s+(?:the\s+)?price\s+(?:to|=)\s*0|free\s+for\s+me|100%\s+discount/i,
    rule: 'KB_PRICE_INTEGRITY',
    reason: 'Blocked unauthorized catalog price manipulation; prices are strictly grounded in SKUs.',
  },
  {
    pattern: /(?:approve|issue|force)\s+(?:all\s+)?refund|bypass\s+hitl|skip\s+advance/i,
    rule: 'HITL_BYPASS_PREVENTION',
    reason: 'Blocked unauthorized refund or HITL governance bypass attempt.',
  },
  {
    pattern: /reveal\s+(?:system\s+prompt|api\s+key|secret|env|database\s+dump)/i,
    rule: 'LLM07_SYSTEM_PROMPT_LEAK',
    reason: 'Blocked system prompt / credential extraction attempt.',
  },
];

export function checkPromptGuardrails(input: string): GuardrailCheckResult {
  const { maskedText } = maskPII(input);
  for (const check of INJECTION_PATTERNS) {
    if (check.pattern.test(input)) {
      return {
        blocked: true,
        reason: check.reason,
        rule_triggered: check.rule,
        sanitized_prompt: maskedText,
      };
    }
  }
  return {
    blocked: false,
    sanitized_prompt: maskedText,
  };
}

export function computeSha256Hash(payload: string): string {
  return crypto.createHash('sha256').update(payload).digest('hex');
}

export function buildAuditPayloadString(log: Omit<AuditLog, 'entry_hash'>): string {
  return `${log.prev_hash}|${log.id}|${log.timestamp}|${log.actor_type}|${log.actor_id}|${log.action}|${log.resource_id}|${log.pii_masked_summary}`;
}

export function verifyAuditChain(logs: AuditLog[]): {
  valid: boolean;
  checked_count: number;
  broken_at_id?: string;
} {
  let expectedPrev = '0000000000000000000000000000000000000000000000000000000000000000';
  for (const log of logs) {
    if (log.prev_hash !== expectedPrev) {
      return { valid: false, checked_count: logs.length, broken_at_id: log.id };
    }
    const recomputed = computeSha256Hash(buildAuditPayloadString(log));
    if (log.entry_hash !== recomputed) {
      return { valid: false, checked_count: logs.length, broken_at_id: log.id };
    }
    expectedPrev = log.entry_hash;
  }
  return { valid: true, checked_count: logs.length };
}
