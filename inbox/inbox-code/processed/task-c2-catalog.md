# Task C2: 创建 src/strategy/StrategyCatalog.ts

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

新建 `src/strategy/StrategyCatalog.ts`。

## 输入文件

- 新建 `src/strategy/StrategyCatalog.ts`

## 具体代码

```typescript
import { CogStrategy, type StrategyProfile } from "../types";

export const STRATEGY_PROFILES: Record<CogStrategy, StrategyProfile> = {
  [CogStrategy.Focused]: {
    strategy: CogStrategy.Focused,
    maxConcurrency: 2,
    maxMemoryMb: 512,
    preferredDepth: 5,
  },
  [CogStrategy.Exploratory]: {
    strategy: CogStrategy.Exploratory,
    maxConcurrency: 4,
    maxMemoryMb: 256,
    preferredDepth: 3,
  },
  [CogStrategy.Conservative]: {
    strategy: CogStrategy.Conservative,
    maxConcurrency: 1,
    maxMemoryMb: 128,
    preferredDepth: 1,
  },
};

export function getStrategyProfile(strategy: CogStrategy): StrategyProfile {
  return STRATEGY_PROFILES[strategy];
}
```

## 输出要求

1. 创建文件
2. `npx tsc --noEmit` 编译通过
3. 写 reply 到 `inbox/inbox-results/task-c2-20260811-cog640-complete.md`

## 禁止

- 不修改其他文件
