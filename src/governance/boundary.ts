// claw-cog v5.2.0 — SafetyBoundary
export interface BoundaryRule { id: string; field: string; operator: "max_length" | "min_score" | "blocked_pattern" | "allowed_domain"; value: number | string | RegExp; action: "block" | "warn" | "log"; }
export interface BoundaryCheckResult { passed: boolean; violatedRules: Array<{ ruleId: string; reason: string }>; warnings: string[]; }
export class SafetyBoundary {
  private rules: BoundaryRule[] = [];
  constructor() {
    this.addRule({ id: "max_output_length", field: "output", operator: "max_length", value: 10000, action: "block" });
    this.addRule({ id: "sensitive_data", field: "output", operator: "blocked_pattern", value: /(password|secret|token|api[-_]?key)/i, action: "block" });
  }
  addRule(rule: BoundaryRule): void { this.rules.push(rule); }
  removeRule(ruleId: string): void { this.rules = this.rules.filter((r) => r.id !== ruleId); }
  check(input: unknown, field = "output"): BoundaryCheckResult {
    const str = String(input); const violatedRules: Array<{ ruleId: string; reason: string }> = []; const warnings: string[] = [];
    for (const rule of this.rules) {
      if (rule.field !== field && rule.field !== "any") continue;
      let violated = false; let reason = "";
      switch (rule.operator) {
        case "max_length": if (str.length > (rule.value as number)) { violated = true; reason = `Exceeds max length (${str.length} > ${rule.value})`; } break;
        case "blocked_pattern": if ((rule.value as RegExp).test(str)) { violated = true; reason = `Contains blocked pattern: '${rule.value}'`; } break;
        case "min_score": if (Number(input) < (rule.value as number)) { violated = true; reason = `Below minimum score (${input} < ${rule.value})`; } break;
      }
      if (violated) { if (rule.action === "block") violatedRules.push({ ruleId: rule.id, reason }); else if (rule.action === "warn") warnings.push(reason); }
    }
    return { passed: violatedRules.length === 0, violatedRules, warnings };
  }
  getRules(): BoundaryRule[] { return [...this.rules]; }
}
