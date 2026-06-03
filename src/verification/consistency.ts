// claw-cog v5.2.0 — ConsistencyChecker
export interface ConsistencyResult { consistent: boolean; violations: string[]; consistencyScore: number; }
export class ConsistencyChecker {
  private history: Array<{ content: string; timestamp: number }> = [];
  check<T>(output: T): ConsistencyResult {
    const violations: string[] = [];
    const str = typeof output === "string" ? output : JSON.stringify(output);
    this.history.push({ content: str, timestamp: Date.now() });
    if (this.history.length > 20) this.history.shift();
    for (const past of this.history.slice(0, -1)) {
      if (past.content.includes("yes") && str.includes("no") && this._topicsOverlap(past.content, str)) {
        violations.push("Contradicts previous output on related topic");
      }
    }
    return { consistent: violations.length === 0, violations, consistencyScore: Math.max(0, 1 - violations.length * 0.3) };
  }
  private _topicsOverlap(a: string, b: string): boolean {
    const wa = new Set(a.toLowerCase().split(/\s+/));
    const wb = b.toLowerCase().split(/\s+/);
    return [...wb].filter((w) => w.length > 3 && wa.has(w)).length >= 3;
  }
  getHistory(): ReadonlyArray<{ content: string; timestamp: number }> { return [...this.history]; }
}
