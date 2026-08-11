import { describe, it, expect } from "vitest";
import { generateDashboardData } from "../../src/strategy/DashboardData";
import { StrategyFeedback } from "../../src/strategy/StrategyFeedback";
import { ABEvaluator } from "../../src/strategy/ABEvaluator";
import { DecisionTracker } from "../../src/strategy/DecisionTracker";
import { StrategySelector } from "../../src/strategy/StrategySelector";

describe("DashboardData", () => {
  it("returns valid JSON structure", () => {
    const fb = new StrategyFeedback();
    const ev = new ABEvaluator();
    const dt = new DecisionTracker();
    const sel = new StrategySelector();
    const result = generateDashboardData(fb, ev, dt, sel);
    expect(result.version).toBe("6.5.0");
    expect(result.strategyStats).toBeDefined();
    expect(result.decisionQuality).toBeDefined();
  });
});
