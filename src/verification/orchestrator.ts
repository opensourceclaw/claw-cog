/** claw-cog Verification Orchestrator — TS migration */

import { VerificationError } from "../exceptions";

export interface VerificationRun {
  id: string;
  module: string;
  status: "passed" | "failed" | "skipped";
  score: number;
  details: string;
  timestamp: string;
}

export class VerificationOrchestrator {
  private checks: Array<{ name: string; fn: () => Promise<{ passed: boolean; score: number; details: string }> }> = [];
  private history: VerificationRun[] = [];

  /** Register a verification check */
  register(name: string, fn: () => Promise<{ passed: boolean; score: number; details: string }>): void {
    if (!name || name.trim() === "") {
      throw new VerificationError("Check name cannot be empty");
    }
    if (typeof fn !== "function") {
      throw new VerificationError("Check handler must be a function");
    }
    this.checks.push({ name, fn });
  }

  /** Run all registered checks */
  async runAll(): Promise<VerificationRun[]> {
    const results: VerificationRun[] = [];

    if (this.checks.length === 0) {
      return results;
    }

    for (const { name, fn } of this.checks) {
      const runId = `vrf-${Date.now()}-${name}`;
      try {
        const result = await fn();
        results.push({
          id: runId,
          module: name,
          status: result.passed ? "passed" : "failed",
          score: result.score,
          details: result.details,
          timestamp: new Date().toISOString(),
        });
      } catch (e) {
        const error = e instanceof VerificationError
          ? e
          : new VerificationError(
              e instanceof Error ? e.message : String(e),
              runId,
              0,
              e instanceof Error ? e : undefined
            );

        results.push({
          id: runId,
          module: name,
          status: "failed",
          score: 0,
          details: `Error: ${error.message}`,
          timestamp: new Date().toISOString(),
        });
      }
    }

    this.history.push(...results);
    return results;
  }

  /** Get pass rate from last run */
  lastPassRate(): number {
    if (this.history.length === 0) return 1;
    const lastRun = this.history.slice(-this.checks.length || -1);
    const passed = lastRun.filter((r) => r.status === "passed").length;
    return Math.round((passed / lastRun.length) * 100) / 100;
  }

  get checkCount(): number { return this.checks.length; }

  reset(): void { this.checks = []; this.history = []; }
}
