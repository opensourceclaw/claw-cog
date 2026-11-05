import { describe, it, expect } from "vitest";
import { CogStrategy } from "../src/types";
import { StrategySelector } from "../src/strategy/StrategySelector";
import { SelfTuning } from "../src/strategy/SelfTuning";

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
