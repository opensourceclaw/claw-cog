import { describe, it, expect } from "vitest";
import { CogStrategy } from "../src/types";
import { StrategyFeedback } from "../src/strategy/StrategyFeedback";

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
