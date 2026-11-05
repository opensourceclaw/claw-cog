# Task C4: 创建 src/strategy/StrategyFeedback.ts

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Stage**: CODE
**SubStage**: implementation
**Priority**: High
**PipelineId**: pipeline-20260811-cog640
**Project**: claw-cog
**Version**: v6.4.0

---

## 任务

新建 `src/strategy/StrategyFeedback.ts`。

## 具体代码

```typescript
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
```

## 输出要求

1. 创建文件
2. `npx tsc --noEmit` 通过
3. 写 reply 到 `inbox/inbox-results/task-c4-20260811-cog640-complete.md`
