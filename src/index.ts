// claw-cog v5.2.0 — Public API (TypeScript)
export { ConsciousAgent } from "./core/agent";
export type { AgentConfig } from "./core/agent";

// C0/C1/C2 Layers
export { C0Layer } from "./layers/c0";
export { C1Layer } from "./layers/c1";
export { C2Layer } from "./layers/c2";
export { computeMetaDPrime } from "./assessment/meta_d_prime";
export type { MetaDResult } from "./assessment/meta_d_prime";
export { ClawMemIntegration } from "./integration/claw_mem_bridge";

// Execution (v5.2.0)
export { ActionExecutor } from "./execution";
export type { ActionHandler, RollbackHandler } from "./execution";
export type { ExecutionContext, ActionResult } from "./execution/types";

// Verification (v5.2.0)
export { OutputValidator, QualityAssessor, ConsistencyChecker } from "./verification";
export type { ValidationResult, QualityMetrics, ConsistencyResult } from "./verification";

// Governance (v5.2.0)
export { Guardrails, SafetyBoundary, PermissionController, AuditLogger } from "./governance";
export type { BoundaryRule, BoundaryCheckResult } from "./governance/boundary";
export type { Permission } from "./governance/permission";
export type { AuditEntry } from "./governance/audit";
export type { GuardrailResult } from "./governance/guardrails";

export type * from "./types";
