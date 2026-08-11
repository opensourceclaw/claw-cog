# Task C3: 创建 src/strategy/StrategySelector.ts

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

新建 `src/strategy/StrategySelector.ts`。

## 输入文件

- 新建 `src/strategy/StrategySelector.ts`

## 具体代码

```typescript
import { CogStrategy, type StrategyInput, type StrategyOutput, type TaskType, type LoadLevel } from "../types";
import { getStrategyProfile } from "./StrategyCatalog";

type WeightMap = Record<TaskType, Record<LoadLevel, Record<CogStrategy, number>>>;

const DEFAULT_WEIGHTS: WeightMap = {
  code_analysis: {
    low: { [CogStrategy.Focused]: 0.8, [CogStrategy.Exploratory]: 0.15, [CogStrategy.Conservative]: 0.05 },
    medium: { [CogStrategy.Focused]: 0.6, [CogStrategy.Exploratory]: 0.3, [CogStrategy.Conservative]: 0.1 },
    high: { [CogStrategy.Focused]: 0.2, [CogStrategy.Exploratory]: 0.4, [CogStrategy.Conservative]: 0.4 },
    critical: { [CogStrategy.Focused]: 0.05, [CogStrategy.Exploratory]: 0.15, [CogStrategy.Conservative]: 0.8 },
  },
  conversation: {
    low: { [CogStrategy.Focused]: 0.3, [CogStrategy.Exploratory]: 0.6, [CogStrategy.Conservative]: 0.1 },
    medium: { [CogStrategy.Focused]: 0.2, [CogStrategy.Exploratory]: 0.6, [CogStrategy.Conservative]: 0.2 },
    high: { [CogStrategy.Focused]: 0.1, [CogStrategy.Exploratory]: 0.5, [CogStrategy.Conservative]: 0.4 },
    critical: { [CogStrategy.Focused]: 0.05, [CogStrategy.Exploratory]: 0.25, [CogStrategy.Conservative]: 0.7 },
  },
  reflection: {
    low: { [CogStrategy.Focused]: 0.1, [CogStrategy.Exploratory]: 0.3, [CogStrategy.Conservative]: 0.6 },
    medium: { [CogStrategy.Focused]: 0.05, [CogStrategy.Exploratory]: 0.25, [CogStrategy.Conservative]: 0.7 },
    high: { [CogStrategy.Focused]: 0.02, [CogStrategy.Exploratory]: 0.18, [CogStrategy.Conservative]: 0.8 },
    critical: { [CogStrategy.Focused]: 0.01, [CogStrategy.Exploratory]: 0.09, [CogStrategy.Conservative]: 0.9 },
  },
};

export class StrategySelector {
  private weights: WeightMap;

  constructor() {
    this.weights = JSON.parse(JSON.stringify(DEFAULT_WEIGHTS));
  }

  select(input: StrategyInput): StrategyOutput {
    const taskWeights = this.weights[input.taskType]?.[input.loadLevel];
    if (!taskWeights) {
      const strategy = CogStrategy.Focused;
      return { selectedStrategy: strategy, profile: getStrategyProfile(strategy), confidence: 0.5 };
    }

    let best: CogStrategy = CogStrategy.Focused;
    let bestWeight = 0;
    for (const [strategy, weight] of Object.entries(taskWeights) as [CogStrategy, number][]) {
      if (weight > bestWeight) { best = strategy; bestWeight = weight; }
    }

    return { selectedStrategy: best, profile: getStrategyProfile(best), confidence: bestWeight };
  }

  updateWeights(weights: WeightMap): void {
    this.weights = weights;
  }

  getWeights(): WeightMap {
    return this.weights;
  }
}
```

## 输出要求

1. 创建文件
2. `npx tsc --noEmit` 编译通过
3. 写 reply 到 `inbox/inbox-results/task-c3-20260811-cog640-complete.md`

## 禁止

- 不修改其他文件
