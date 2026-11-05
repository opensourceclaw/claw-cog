import { describe, it, expect } from "vitest";
import { CogStrategy } from "../src/types";
import { StrategySelector } from "../src/strategy/StrategySelector";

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
