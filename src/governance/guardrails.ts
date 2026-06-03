// claw-cog v5.2.0 — Guardrails (combined boundary + permission + audit)
import { SafetyBoundary } from "./boundary";
import { PermissionController } from "./permission";
import { AuditLogger } from "./audit";
export interface GuardrailResult { safe: boolean; blocked: string[]; permissions: Array<{ action: string; allowed: boolean }>; auditEntry: { action: string; status: string }; }
export class Guardrails {
  readonly boundary: SafetyBoundary;
  readonly permission: PermissionController;
  readonly audit: AuditLogger;
  constructor() { this.boundary = new SafetyBoundary(); this.permission = new PermissionController(); this.audit = new AuditLogger(); }
  check(output: unknown, action: string, actor = "cognitive"): GuardrailResult {
    const br = this.boundary.check(output);
    if (!br.passed) { this.audit.log({ action, actor, status: "blocked" }); return { safe: false, blocked: br.violatedRules.map((r) => r.reason), permissions: [], auditEntry: { action, status: "blocked" } }; }
    const perm = this.permission.check(action);
    if (!perm.allowed) { this.audit.log({ action, actor, status: "denied" }); return { safe: false, blocked: [], permissions: [perm], auditEntry: { action, status: "denied" } }; }
    this.audit.log({ action, actor, status: "allowed" });
    return { safe: true, blocked: [], permissions: [perm], auditEntry: { action, status: "allowed" } };
  }
}
