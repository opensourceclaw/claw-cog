# Task C5: 创建 src/strategy/SelfTuning.ts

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

新建 `src/strategy/SelfTuning.ts`。

## 具体代码

```typescript
import { CogStrategy, type StrategyFeedbackEntry, type TaskType, type LoadLevel } from "../types";
import { StrategySelector } from "./StrategySelector";

type WeightMap = Record<TaskType, Record<LoadLevel, Record<CogStrategy, number>>>;

const EMA_ALPHA = 0.3; // 新反馈权重

export class SelfTuning {
  private feedbackCount = 0;

  constructor(private selector: StrategySelector) {}

  recordFeedback(entry: StrategyFeedbackEntry): void {
    this.feedbackCount++;
    const weights = this.selector.getWeights();
    const taskWeights = weights[entry.taskType]?.[entry.loadLevel];
    if (!taskWeights) return;

    // 计算得分：延迟越低 + 内存越少 = 得分越高
    const latencyScore = Math.max(0, 1 - entry.metrics.latencyMs / 5000);
    const memoryScore = Math.max(0, 1 - entry.metrics.memoryUsedMb / 512);
    const score = (latencyScore + memoryScore) / 2;

    // EMA 更新
    const oldWeight = taskWeights[entry.strategy] ?? 0;
    taskWeights[entry.strategy] = oldWeight * (1 - EMA_ALPHA) + score * EMA_ALPHA;

    this.selector.updateWeights(weights);
  }

  getFeedbackCount(): number {
    return this.feedbackCount;
  }
}
```

## 输出要求

1. 创建文件
2. `npx tsc --noEmit` 通过
3. 写 reply 到 `inbox/inbox-results/task-c5-20260811-cog640-complete.md`
