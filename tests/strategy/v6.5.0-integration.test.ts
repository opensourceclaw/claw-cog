import { describe, it, expect } from "vitest";
import { CogStrategy } from "../../src/types";
import { ABEvaluator } from "../../src/strategy/ABEvaluator";
import { DecisionTracker } from "../../src/strategy/DecisionTracker";
import { StrategySelector } from "../../src/strategy/StrategySelector";
import { StrategyFeedback } from "../../src/strategy/StrategyFeedback";
import { generateDashboardData } from "../../src/strategy/DashboardData";

describe("v6.5.0 Integration", () => {
  it("ABEvaluator -> DecisionTracker -> DashboardData", () => {
    const fb = new StrategyFeedback();
    const evalr = new ABEvaluator();
    const tracker = new DecisionTracker();
    const selector = new StrategySelector();
    const r = selector.select({ taskType: "code_analysis", loadLevel: "low", currentMemoryMb: 50 });
    tracker.record({ timestamp: Date.now(), strategy: r.selectedStrategy, decisionType: "code", outcome: "passed", reviewPassed: true, correctionsNeeded: 0 });
    const dash = generateDashboardData(fb, evalr, tracker, selector);
    expect(dash.version).toBe("6.5.0");
    expect(dash.decisionQuality.score).toBeGreaterThan(0);
  });
});
