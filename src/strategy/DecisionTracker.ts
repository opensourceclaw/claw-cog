import type { DecisionEntry } from "../types.js";

export class DecisionTracker {
  private history: DecisionEntry[] = [];

  record(entry: DecisionEntry): void { this.history.push(entry); }
  getHistory(limit = 20): DecisionEntry[] { return this.history.slice(-limit); }
  
  calculateQualityScore(): number {
    if (this.history.length === 0) return 100;
    const recent = this.history.slice(-50);
    const total = recent.length;
    const passed = recent.filter(e => e.outcome === "passed").length;
    const needsFix = recent.filter(e => e.outcome === "needs_fix").length;
    return Math.round((passed * 2 + needsFix) / (total * 2) * 100);
  }
}
