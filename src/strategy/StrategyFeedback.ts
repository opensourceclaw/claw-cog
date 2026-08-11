import { CogStrategy, type StrategyFeedbackEntry } from "../types";

export class StrategyFeedback {
  private history: StrategyFeedbackEntry[] = [];

  record(entry: StrategyFeedbackEntry): void {
    this.history.push(entry);
  }

  getRecent(limit = 10): StrategyFeedbackEntry[] {
    return this.history.slice(-limit);
  }

  getStats(strategy: CogStrategy): { avgLatency: number; avgMemory: number; count: number } {
    const entries = this.history.filter(e => e.strategy === strategy);
    if (entries.length === 0) return { avgLatency: 0, avgMemory: 0, count: 0 };
    const avgLatency = entries.reduce((s, e) => s + e.metrics.latencyMs, 0) / entries.length;
    const avgMemory = entries.reduce((s, e) => s + e.metrics.memoryUsedMb, 0) / entries.length;
    return { avgLatency, avgMemory, count: entries.length };
  }
}
