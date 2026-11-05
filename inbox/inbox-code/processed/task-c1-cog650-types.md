# Task C1: 修改 src/types.ts - 新增 AB 评估类型

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Stage**: CODE
**SubStage**: implementation
**Priority**: High
**PipelineId**: pipeline-20260811-cog650
**Project**: claw-cog
**Version**: v6.5.0

---

## 任务

修改 `src/types.ts`，在文件末尾追加以下类型：

## 具体代码

```typescript
// v6.5.0: A/B Evaluation + Decision Quality

export interface ABResult {
  control: { avgScore: number; count: number };
  treatment: { avgScore: number; count: number };
  winner: "control" | "treatment" | "inconclusive";
  confidence: number;
  sampleSize: number;
}

export interface DecisionEntry {
  timestamp: number;
  strategy: CogStrategy;
  decisionType: string;
  outcome: "passed" | "failed" | "needs_fix";
  reviewPassed: boolean;
  correctionsNeeded: number;
}

export interface DashboardExport {
  version: string;
  generatedAt: number;
  strategyStats: Record<CogStrategy, { avgLatency: number; avgMemory: number; count: number }>;
  abComparison: ABResult | null;
  decisionQuality: { score: number; history: DecisionEntry[] };
  weightEvolution: Record<TaskType, Record<LoadLevel, Record<CogStrategy, number>>>;
}
```

## 输出要求

1. 修改文件，追加到末尾
2. `npx tsc --noEmit` 通过
3. 写 reply
