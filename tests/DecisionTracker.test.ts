import { describe, it, expect } from "vitest";
import { DecisionTracker } from "../src/strategy/DecisionTracker";
import { CogStrategy } from "../src/types";

describe("DecisionTracker", () => {
  const tracker = new DecisionTracker();

  it("records an entry", () => {
    tracker.record({
      timestamp: Date.now(),
      strategy: CogStrategy.Focused,
      decisionType: "strategy_select",
      outcome: "passed",
      reviewPassed: true,
      correctionsNeeded: 0,
    });
    expect(tracker.getHistory()).toHaveLength(1);
  });

  it("getHistory respects limit", () => {
    for (let i = 0; i < 25; i++) {
      tracker.record({
        timestamp: Date.now(),
        strategy: CogStrategy.Exploratory,
        decisionType: "strategy_select",
        outcome: "passed",
        reviewPassed: true,
        correctionsNeeded: 0,
      });
    }
    expect(tracker.getHistory(20)).toHaveLength(20);
  });

  it("calculateQualityScore returns 100 for empty history", () => {
    const t = new DecisionTracker();
    expect(t.calculateQualityScore()).toBe(100);
  });

  it("calculateQualityScore returns correct score for mixed outcomes", () => {
    const t = new DecisionTracker();
    t.record({
      timestamp: Date.now(),
      strategy: CogStrategy.Focused,
      decisionType: "strategy_select",
      outcome: "passed",
      reviewPassed: true,
      correctionsNeeded: 0,
    });
    t.record({
      timestamp: Date.now(),
      strategy: CogStrategy.Exploratory,
      decisionType: "strategy_select",
      outcome: "failed",
      reviewPassed: false,
      correctionsNeeded: 3,
    });
    t.record({
      timestamp: Date.now(),
      strategy: CogStrategy.Conservative,
      decisionType: "strategy_select",
      outcome: "needs_fix",
      reviewPassed: false,
      correctionsNeeded: 1,
    });
    // passed=1 (2pts), needs_fix=1 (1pt), failed=1 (0pt) = 3/6 = 50%
    expect(t.calculateQualityScore()).toBe(50);
  });

  it("calculateQualityScore gives max score for all passed", () => {
    const t = new DecisionTracker();
    for (let i = 0; i < 5; i++) {
      t.record({
        timestamp: Date.now(),
        strategy: CogStrategy.Focused,
        decisionType: "strategy_select",
        outcome: "passed",
        reviewPassed: true,
        correctionsNeeded: 0,
      });
    }
    expect(t.calculateQualityScore()).toBe(100);
  });
});
