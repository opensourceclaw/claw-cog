# Tasks UT1-UT5: 创建 tests_ts/strategy/ 测试文件

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Stage**: CODE
**SubStage**: unit-test
**Priority**: Medium
**PipelineId**: pipeline-20260811-cog640
**Project**: claw-cog
**Version**: v6.4.0

---

## 任务

创建 `tests_ts/strategy/` 目录，新增以下 5 个文件。

### UT1: tests_ts/strategy/StrategyCatalog.test.ts

```typescript
import { describe, it, expect } from "vitest";
import { CogStrategy } from "../../src/types";
import { STRATEGY_PROFILES, getStrategyProfile } from "../../src/strategy/StrategyCatalog";

describe("StrategyCatalog", () => {
  it("has 3 strategy profiles", () => expect(Object.keys(STRATEGY_PROFILES)).toHaveLength(3));
  it("focused has correct profile", () => {
    const p = STRATEGY_PROFILES[CogStrategy.Focused];
    expect(p.strategy).toBe(CogStrategy.Focused);
    expect(p.preferredDepth).toBe(5);
  });
  it("exploratory has correct profile", () => {
    const p = STRATEGY_PROFILES[CogStrategy.Exploratory];
    expect(p.maxConcurrency).toBe(4);
  });
  it("conservative has correct profile", () => {
    const p = STRATEGY_PROFILES[CogStrategy.Conservative];
    expect(p.maxMemoryMb).toBe(128);
  });
  it("getStrategyProfile returns correct profile", () => {
    expect(getStrategyProfile(CogStrategy.Focused).preferredDepth).toBe(5);
  });
});
```

### UT2: tests_ts/strategy/StrategySelector.test.ts

```typescript
import { describe, it, expect } from "vitest";
import { CogStrategy } from "../../src/types";
import { StrategySelector } from "../../src/strategy/StrategySelector";

describe("StrategySelector", () => {
  const selector = new StrategySelector();
  it("selects focused for code_analysis low load", () => {
    expect(selector.select({ taskType: "code_analysis", loadLevel: "low", currentMemoryMb: 100 }).selectedStrategy).toBe(CogStrategy.Focused);
  });
  it("selects exploratory for conversation medium load", () => {
    expect(selector.select({ taskType: "conversation", loadLevel: "medium", currentMemoryMb: 200 }).selectedStrategy).toBe(CogStrategy.Exploratory);
  });
  it("selects conservative for reflection low load", () => {
    expect(selector.select({ taskType: "reflection", loadLevel: "low", currentMemoryMb: 100 }).selectedStrategy).toBe(CogStrategy.Conservative);
  });
  it("selects conservative for critical load regardless of task", () => {
    expect(selector.select({ taskType: "code_analysis", loadLevel: "critical", currentMemoryMb: 600 }).selectedStrategy).toBe(CogStrategy.Conservative);
  });
  it("returns confidence between 0 and 1", () => {
    const out = selector.select({ taskType: "code_analysis", loadLevel: "low", currentMemoryMb: 100 });
    expect(out.confidence).toBeGreaterThan(0);
    expect(out.confidence).toBeLessThanOrEqual(1);
  });
  it("profile matches selected strategy", () => {
    const out = selector.select({ taskType: "code_analysis", loadLevel: "low", currentMemoryMb: 100 });
    expect(out.profile.strategy).toBe(out.selectedStrategy);
  });
});
```

### UT3: tests_ts/strategy/StrategyFeedback.test.ts

```typescript
import { describe, it, expect } from "vitest";
import { CogStrategy } from "../../src/types";
import { StrategyFeedback } from "../../src/strategy/StrategyFeedback";

describe("StrategyFeedback", () => {
  const feedback = new StrategyFeedback();
  it("records entry", () => {
    feedback.record({ strategy: CogStrategy.Focused, taskType: "code_analysis", loadLevel: "low", metrics: { latencyMs: 100, memoryUsedMb: 50 }, timestamp: Date.now() });
    expect(feedback.getRecent()).toHaveLength(1);
  });
  it("getRecent respects limit", () => {
    for (let i = 0; i < 15; i++) feedback.record({ strategy: CogStrategy.Focused, taskType: "code_analysis", loadLevel: "low", metrics: { latencyMs: 100, memoryUsedMb: 50 }, timestamp: Date.now() });
    expect(feedback.getRecent(5)).toHaveLength(5);
  });
  it("getStats returns correct stats", () => {
    const stats = feedback.getStats(CogStrategy.Focused);
    expect(stats.count).toBeGreaterThan(0);
    expect(stats.avgLatency).toBeGreaterThan(0);
    expect(stats.avgMemory).toBeGreaterThan(0);
  });
  it("getStats returns 0 for unknown strategy", () => {
    const stats = feedback.getStats(CogStrategy.Conservative);
    expect(stats.count).toBe(0);
  });
});
```

### UT4: tests_ts/strategy/SelfTuning.test.ts

```typescript
import { describe, it, expect } from "vitest";
import { CogStrategy } from "../../src/types";
import { StrategySelector } from "../../src/strategy/StrategySelector";
import { SelfTuning } from "../../src/strategy/SelfTuning";

describe("SelfTuning", () => {
  const selector = new StrategySelector();
  const tuning = new SelfTuning(selector);
  it("updates weight after feedback", () => {
    const before = selector.select({ taskType: "code_analysis", loadLevel: "low", currentMemoryMb: 100 });
    tuning.recordFeedback({ strategy: CogStrategy.Exploratory, taskType: "code_analysis", loadLevel: "low", metrics: { latencyMs: 50, memoryUsedMb: 30 }, timestamp: Date.now() });
    expect(tuning.getFeedbackCount()).toBe(1);
    // Weight should be updated but focused may still be highest
    const after = selector.select({ taskType: "code_analysis", loadLevel: "low", currentMemoryMb: 100 });
    expect(after.selectedStrategy).toBeDefined();
  });
  it("multiple feedbacks increase counter", () => {
    for (let i = 0; i < 5; i++) tuning.recordFeedback({ strategy: CogStrategy.Focused, taskType: "code_analysis", loadLevel: "medium", metrics: { latencyMs: 200, memoryUsedMb: 100 }, timestamp: Date.now() });
    expect(tuning.getFeedbackCount()).toBe(6);
  });
});
```

### UT5: tests_ts/strategy/integration.test.ts

```typescript
import { describe, it, expect } from "vitest";
import { CogStrategy } from "../../src/types";
import { StrategySelector } from "../../src/strategy/StrategySelector";
import { StrategyFeedback } from "../../src/strategy/StrategyFeedback";
import { SelfTuning } from "../../src/strategy/SelfTuning";

describe("Strategy Integration", () => {
  it("Selector -> Feedback -> SelfTuning closed loop", () => {
    const selector = new StrategySelector();
    const feedback = new StrategyFeedback();
    const tuning = new SelfTuning(selector);

    const out = selector.select({ taskType: "code_analysis", loadLevel: "low", currentMemoryMb: 100 });
    expect(out.selectedStrategy).toBeDefined();

    feedback.record({ strategy: out.selectedStrategy, taskType: "code_analysis", loadLevel: "low", metrics: { latencyMs: 120, memoryUsedMb: 80 }, timestamp: Date.now() });
    const stats = feedback.getStats(out.selectedStrategy);
    expect(stats.count).toBeGreaterThan(0);

    tuning.recordFeedback({ strategy: out.selectedStrategy, taskType: "code_analysis", loadLevel: "low", metrics: { latencyMs: 120, memoryUsedMb: 80 }, timestamp: Date.now() });
    expect(tuning.getFeedbackCount()).toBeGreaterThan(0);
  });
});
```

## 输出要求

1. 创建 `tests_ts/strategy/` 目录和以上 5 个文件
2. `npx vitest run tests_ts/strategy/` 全部通过
3. `npm test` 全部通过
4. 写 reply 到 `inbox/inbox-results/task-ut1-5-20260811-cog640-complete.md`
