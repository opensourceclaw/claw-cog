# Task C1: 修改 src/types.ts - 新增 CogStrategy 类型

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

修改 `src/types.ts`，在文件末尾新增以下类型定义。

## 输入文件

- `src/types.ts` — 修改此文件，追加到文件末尾（import 语句之后）

## 具体修改

在文件末尾追加以下代码：

```typescript
// v6.4.0: Adaptive Cognitive Strategies
export enum CogStrategy {
  Focused = "focused",
  Exploratory = "exploratory",
  Conservative = "conservative",
}

export type TaskType = "code_analysis" | "conversation" | "reflection";
export type LoadLevel = "low" | "medium" | "high" | "critical";

export interface StrategyProfile {
  strategy: CogStrategy;
  maxConcurrency: number;
  maxMemoryMb: number;
  preferredDepth: number;
}

export interface StrategyInput {
  taskType: TaskType;
  loadLevel: LoadLevel;
  currentMemoryMb: number;
}

export interface StrategyOutput {
  selectedStrategy: CogStrategy;
  profile: StrategyProfile;
  confidence: number;
}

export interface StrategyFeedbackEntry {
  strategy: CogStrategy;
  taskType: TaskType;
  loadLevel: LoadLevel;
  metrics: {
    latencyMs: number;
    precision?: number;
    memoryUsedMb: number;
  };
  timestamp: number;
}
```

## 输出要求

1. 修改 `src/types.ts`
2. 写 reply 到 `inbox/inbox-results/task-c1-20260811-cog640-complete.md`
3. 运行 `npx tsc --noEmit` 验证通过的输出写入 reply

## 验证标准

- [ ] `npx tsc --noEmit` 通过
- [ ] `src/types.ts` 包含所有新增类型
- [ ] reply 文件已写入

## 禁止

- 不修改其他任何文件
