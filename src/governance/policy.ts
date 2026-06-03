/** claw-cog governance policy enforcer — TS migration */
export type PolicyDecision = "allowed" | "denied" | "restricted";

export interface PolicyResult {
  allowed: boolean;
  decision: PolicyDecision;
  explanation: string;
  boundaryDecision?: { safe: boolean; reason?: string };
  permissionDecision?: { granted: boolean; role?: string };
  details: Record<string, string>;
}

export class PolicyEnforcer {
  private policies: Array<{ name: string; condition: (ctx: Record<string, unknown>) => boolean; decision: PolicyDecision }> = [];

  /** Add a declarative policy rule */
  addPolicy(
    name: string,
    condition: (ctx: Record<string, unknown>) => boolean,
    decision: PolicyDecision
  ): void {
    this.policies.push({ name, condition, decision });
  }

  /** Evaluate all policies against a context */
  evaluate(action: string, context: Record<string, unknown>): PolicyResult {
    const details: Record<string, string> = {};

    // Check boundary safety
    const boundarySafe = this.checkBoundaries(action, context);
    if (!boundarySafe.safe) {
      return {
        allowed: false, decision: "denied",
        explanation: `Safety boundary violated: ${boundarySafe.reason}`,
        boundaryDecision: boundarySafe, details,
      };
    }

    // Evaluate declarative policies
    for (const policy of this.policies) {
      if (policy.condition(context)) {
        if (policy.decision === "denied") {
          return {
            allowed: false, decision: "denied",
            explanation: `Policy "${policy.name}" denied`,
            details: { ...details, deniedBy: policy.name },
          };
        }
        if (policy.decision === "restricted") {
          details.restricted = policy.name;
        }
      }
    }

    // Check permission
    const permResult = this.checkPermission(context);
    if (details.restricted || !permResult.granted) {
      return {
        allowed: permResult.granted, decision: details.restricted ? "restricted" : "denied",
        explanation: permResult.granted ? "Restricted access" : `Permission denied (role: ${permResult.role})`,
        boundaryDecision: boundarySafe, permissionDecision: permResult, details,
      };
    }

    return {
      allowed: true, decision: "allowed",
      explanation: "Policy check passed",
      boundaryDecision: boundarySafe, permissionDecision: permResult, details,
    };
  }

  private checkBoundaries(_action: string, _ctx: Record<string, unknown>): { safe: boolean; reason?: string } {
    // Check for destructive actions
    const lower = _action.toLowerCase();
    if (lower.includes("rm -rf") || lower.includes("drop database")) {
      return { safe: false, reason: "Destructive action blocked" };
    }
    return { safe: true };
  }

  private checkPermission(ctx: Record<string, unknown>): { granted: boolean; role?: string } {
    const role = (ctx.role as string) ?? (ctx.userRole as string) ?? "user";
    const isAdmin = role === "admin" || role === "owner";
    return { granted: isAdmin || role !== "blocked", role };
  }

  /** Reset all policies */
  reset(): void { this.policies = []; }

  get policyCount(): number { return this.policies.length; }
}
