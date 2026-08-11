# Tasks C6-C8: strategy/index.ts + 源索引更新 + cog_state 集成

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Stage**: CODE
**SubStage**: implementation
**Priority**: Medium
**PipelineId**: pipeline-20260811-cog640
**Project**: claw-cog
**Version**: v6.4.0

---

## C6：创建 src/strategy/index.ts

```typescript
export { STRATEGY_PROFILES, getStrategyProfile } from "./StrategyCatalog";
export { StrategySelector } from "./StrategySelector";
export { StrategyFeedback } from "./StrategyFeedback";
export { SelfTuning } from "./SelfTuning";
```

## C7：更新 src/index.ts

在文件末尾追加：
```typescript
export * from "./strategy";
```

## C8：集成到 src/cog_state.ts

在 CogState 类中新增 `getCurrentStrategy` 方法。找到合适的 export class 位置，新增一个 import 和方法：

在文件顶部添加：
```typescript
import { CogStrategy, type TaskType, type LoadLevel, type StrategyOutput } from "../types";
import { getStrategyProfile } from "../strategy/StrategyCatalog";
```

在 CogState 类中新增方法：
```typescript
getCurrentStrategy(taskType: TaskType = "code_analysis", loadLevel: LoadLevel = "low", currentMemoryMb = 128): StrategyOutput {
  // 简化版：基于负载直接选择策略，不依赖 Selector 实例（避免循环依赖）
  let strategy: CogStrategy;
  if (loadLevel === "critical" || loadLevel === "high") {
    strategy = CogStrategy.Conservative;
  } else if (taskType === "code_analysis") {
    strategy = CogStrategy.Focused;
  } else if (taskType === "reflection") {
    strategy = CogStrategy.Conservative;
  } else {
    strategy = CogStrategy.Exploratory;
  }
  return { selectedStrategy: strategy, profile: getStrategyProfile(strategy), confidence: 0.7 };
}
```

## 输出要求

以上三个 task 完成后：
1. `npx tsc --noEmit` 通过
2. 写 reply 到 `inbox/inbox-results/task-c6-c8-20260811-cog640-complete.md`
