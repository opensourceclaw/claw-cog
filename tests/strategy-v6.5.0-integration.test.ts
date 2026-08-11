import { describe, it, expect } from "vitest";
import { CogStrategy } from "../src/types";
import { ABEvaluator } from "../src/strategy/ABEvaluator";
import { DecisionTracker } from "../src/strategy/DecisionTracker";
import { StrategyFeedback } from "../src/strategy/StrategyFeedback";
import { StrategySelector } from "../src/strategy/StrategySelector";
import { SelfTuning } from "../src/strategy/SelfTuning";
import { generateDashboardData } from "../src/strategy/DashboardData";

describe("v6.5.0 Integration", () => {
  it("ABEvaluator assigns groups, DecisionTracker records, DashboardData exports JSON", () => {
    const evaluator = new ABEvaluator();
    const tracker = new DecisionTracker();
    const feedback = new StrategyFeedback();
    const selector = new StrategySelector();

    // A/B evaluator assigns groups
    for (let i = 0; i < 10; i++) {
      const group = evaluator.assignGroup();
      evaluator.recordResult(group, Math.random());
    }
    const abResult = evaluator.compare();
    expect(abResult.sampleSize).toBe(10);

    // DecisionTracker records
    tracker.record({
      timestamp: Date.now(),
      strategy: CogStrategy.Focused,
      decisionType: "strategy_select",
      outcome: "passed",
      reviewPassed: true,
      correctionsNeeded: 0,
    });
    expect(tracker.getHistory()).toHaveLength(1);

    // DashboardData exports valid JSON
    const dashboard = generateDashboardData(feedback, evaluator, tracker, selector);
    expect(dashboard.version).toBe("6.5.0");
    expect(dashboard.strategyStats).toBeDefined();
    expect(dashboard.abComparison).toBeDefined();
    expect(dashboard.decisionQuality).toBeDefined();
    expect(dashboard.weightEvolution).toBeDefined();
  });

  it("SelfTuning is still functional", () => {
    const selector = new StrategySelector();
    const tuning = new SelfTuning(selector);

    expect(tuning).toBeDefined();
    expect(tuning.getFeedbackCount()).toBe(0);
  });
});
