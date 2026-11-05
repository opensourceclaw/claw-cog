# Tasks C2-C5: A/B Evaluator, DecisionTracker, DashboardData, barrel update

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Stage**: CODE
**SubStage**: implementation
**Priority**: High
**PipelineId**: pipeline-20260811-cog650
**Project**: claw-cog
**Version**: v6.5.0

---

## C2: src/strategy/ABEvaluator.ts

```typescript
import type { ABResult } from "../types";

export class ABEvaluator {
  private control: { scores: number[] } = { scores: [] };
  private treatment: { scores: number[] } = { scores: [] };
  private counter = 0;

  assignGroup(): "control" | "treatment" {
    return this.counter++ % 2 === 0 ? "control" : "treatment";
  }

  recordResult(group: string, score: number): void {
    if (group === "control") this.control.scores.push(score);
    else this.treatment.scores.push(score);
  }

  compare(): ABResult {
    const cAvg = this.control.scores.length > 0 ? this.control.scores.reduce((a, b) => a + b, 0) / this.control.scores.length : 0;
    const tAvg = this.treatment.scores.length > 0 ? this.treatment.scores.reduce((a, b) => a + b, 0) / this.treatment.scores.length : 0;
    const diff = Math.abs(tAvg - cAvg);
    const sampleSize = this.control.scores.length + this.treatment.scores.length;
    const confidence = sampleSize >= 10 ? Math.min(diff * 10, 0.95) : 0.5;
    const winner = diff < 0.05 ? "inconclusive" : tAvg > cAvg ? "treatment" : "control";
    return { control: { avgScore: cAvg, count: this.control.scores.length }, treatment: { avgScore: tAvg, count: this.treatment.scores.length }, winner, confidence, sampleSize };
  }
}
```

## C3: src/strategy/DecisionTracker.ts

```typescript
import type { DecisionEntry } from "../types";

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
```

## C4: src/strategy/DashboardData.ts

```typescript
import { type DashboardExport, type CogStrategy } from "../types";
import { StrategyFeedback } from "./StrategyFeedback";
import { ABEvaluator } from "./ABEvaluator";
import { DecisionTracker } from "./DecisionTracker";
import { StrategySelector } from "./StrategySelector";

export function generateDashboardData(feedback: StrategyFeedback, evaluator: ABEvaluator, tracker: DecisionTracker, selector: StrategySelector): DashboardExport {
  const strategies: CogStrategy[] = ["focused", "exploratory", "conservative"];
  const strategyStats: Record<string, any> = {};
  for (const s of strategies) { strategyStats[s] = feedback.getStats(s); }
  return { version: "6.5.0", generatedAt: Date.now(), strategyStats: strategyStats as any, abComparison: evaluator.compare(), decisionQuality: { score: tracker.calculateQualityScore(), history: tracker.getHistory(10) }, weightEvolution: selector.getWeights() };
}
```

## C5: src/strategy/index.ts

追加：
```typescript
export { ABEvaluator } from "./ABEvaluator";
export { DecisionTracker } from "./DecisionTracker";
export { generateDashboardData } from "./DashboardData";
```

## 输出要求

所有 task 完成后：`npx tsc --noEmit` 通过，写 reply
