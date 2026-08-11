import { describe, it, expect } from "vitest";
import { CogStrategy } from "../src/types";
import { StrategySelector } from "../src/strategy/StrategySelector";
import { StrategyFeedback } from "../src/strategy/StrategyFeedback";
import { SelfTuning } from "../src/strategy/SelfTuning";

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
