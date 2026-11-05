import { describe, it, expect } from "vitest";
import { StrategyFeedback } from "../src/strategy/StrategyFeedback";
import { StrategySelector } from "../src/strategy/StrategySelector";
import { ABEvaluator } from "../src/strategy/ABEvaluator";
import { DecisionTracker } from "../src/strategy/DecisionTracker";
import { generateDashboardData } from "../src/strategy/DashboardData";

describe("DashboardData", () => {
  it("returns valid JSON structure", () => {
    const feedback = new StrategyFeedback();
    const evaluator = new ABEvaluator();
    const tracker = new DecisionTracker();
    const selector = new StrategySelector();

    const result = generateDashboardData(feedback, evaluator, tracker, selector);
    expect(result).toHaveProperty("version");
    expect(result).toHaveProperty("generatedAt");
    expect(result).toHaveProperty("strategyStats");
    expect(result).toHaveProperty("abComparison");
    expect(result).toHaveProperty("decisionQuality");
    expect(result).toHaveProperty("weightEvolution");
  });

  it("includes strategyStats for all strategies", () => {
    const feedback = new StrategyFeedback();
    const evaluator = new ABEvaluator();
    const tracker = new DecisionTracker();
    const selector = new StrategySelector();

    const result = generateDashboardData(feedback, evaluator, tracker, selector);
    expect(result.strategyStats).toHaveProperty("focused");
    expect(result.strategyStats).toHaveProperty("exploratory");
    expect(result.strategyStats).toHaveProperty("conservative");
    expect(result.strategyStats.focused).toHaveProperty("avgLatency");
    expect(result.strategyStats.focused).toHaveProperty("avgMemory");
    expect(result.strategyStats.focused).toHaveProperty("count");
  });

  it("abComparison returns valid ABResult", () => {
    const feedback = new StrategyFeedback();
    const evaluator = new ABEvaluator();
    const tracker = new DecisionTracker();
    const selector = new StrategySelector();

    const result = generateDashboardData(feedback, evaluator, tracker, selector);
    expect(result.abComparison).toHaveProperty("control");
    expect(result.abComparison).toHaveProperty("treatment");
    expect(result.abComparison).toHaveProperty("winner");
    expect(result.abComparison).toHaveProperty("confidence");
    expect(result.abComparison).toHaveProperty("sampleSize");
  });

  it("decisionQuality includes score and history", () => {
    const feedback = new StrategyFeedback();
    const evaluator = new ABEvaluator();
    const tracker = new DecisionTracker();
    const selector = new StrategySelector();

    const result = generateDashboardData(feedback, evaluator, tracker, selector);
    expect(result.decisionQuality).toHaveProperty("score");
    expect(result.decisionQuality).toHaveProperty("history");
    expect(Array.isArray(result.decisionQuality.history)).toBe(true);
  });

  it("weightEvolution is defined", () => {
    const feedback = new StrategyFeedback();
    const evaluator = new ABEvaluator();
    const tracker = new DecisionTracker();
    const selector = new StrategySelector();

    const result = generateDashboardData(feedback, evaluator, tracker, selector);
    expect(result.weightEvolution).toBeDefined();
  });
});
