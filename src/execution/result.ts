/** claw-cog Execution Result — TS migration */
export interface ExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  durationMs: number;
  metadata: Record<string, string>;
  layer: "C0" | "C1" | "C2";
}

export interface BatchResult {
  total: number;
  succeeded: number;
  failed: number;
  results: ExecutionResult[];
  totalDurationMs: number;
}

export class ResultCollector {
  private results: ExecutionResult[] = [];

  /** Record a single execution result */
  record(params: {
    success: boolean;
    output: string;
    error?: string;
    durationMs: number;
    metadata?: Record<string, string>;
    layer?: ExecutionResult["layer"];
  }): ExecutionResult {
    const result: ExecutionResult = {
      success: params.success,
      output: params.output,
      error: params.error,
      durationMs: params.durationMs,
      metadata: params.metadata ?? {},
      layer: params.layer ?? "C1",
    };

    this.results.push(result);
    return result;
  }

  /** Get batch statistics */
  batchSummary(): BatchResult {
    const succeeded = this.results.filter((r) => r.success).length;
    return {
      total: this.results.length,
      succeeded,
      failed: this.results.length - succeeded,
      results: this.results,
      totalDurationMs: this.results.reduce((s, r) => s + r.durationMs, 0),
    };
  }

  /** Success rate */
  successRate(): number {
    if (this.results.length === 0) return 1;
    return Math.round(
      (this.results.filter((r) => r.success).length / this.results.length) * 100
    ) / 100;
  }

  /** Average duration */
  averageDuration(): number {
    if (this.results.length === 0) return 0;
    return Math.round(
      this.results.reduce((s, r) => s + r.durationMs, 0) / this.results.length
    );
  }

  reset(): void { this.results = []; }
}
