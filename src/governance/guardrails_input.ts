/** claw-cog guardrails — Input Filter (TS migration) */
const BLOCKED_PATTERNS = [
  /\bDROP\s+TABLE\b/i, /\bDROP\s+DATABASE\b/i, /\bTRUNCATE\s+TABLE\b/i,
  /<script\b/i, /\bDELETE\s+FROM\b/i, /\bEXEC\s*\(/i,
];

const SENSITIVE_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b\d{3}-\d{2}-\d{4}\b/, label: "SSN" },
  { pattern: /\b\d{16}\b/, label: "credit_card" },
  { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, label: "email" },
];

export interface FilterResult {
  safe: boolean;
  filtered: string;
  reason?: string;
}

export class InputFilter {
  constructor(private maxLength = 50000) {}

  filter(input: string): FilterResult {
    if (!input?.trim()) {
      return { safe: false, filtered: "", reason: "Empty input" };
    }

    if (input.length > this.maxLength) {
      return { safe: false, filtered: input.slice(0, this.maxLength), reason: `Input too long (${input.length} > ${this.maxLength})` };
    }

    for (const pattern of BLOCKED_PATTERNS) {
      if (pattern.test(input)) {
        return { safe: false, filtered: "", reason: `Blocked pattern: ${pattern.source}` };
      }
    }

    for (const { pattern, label } of SENSITIVE_PATTERNS) {
      if (pattern.test(input)) {
        return { safe: false, filtered: "", reason: `Contains sensitive data: ${label}` };
      }
    }

    return { safe: true, filtered: input };
  }
}
