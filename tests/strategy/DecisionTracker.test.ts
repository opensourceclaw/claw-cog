import { describe, it, expect } from "vitest";
import { CogStrategy } from "../../src/types";
import { DecisionTracker } from "../../src/strategy/DecisionTracker";

describe("DecisionTracker", () => {
  it("record and getHistory", () => {
    const dt = new DecisionTracker();
    dt.record({ timestamp: Date.now(), strategy: CogStrategy.Focused, decisionType: "test", outcome: "passed", reviewPassed: true, correctionsNeeded: 0 });
    expect(dt.getHistory().length).toBe(1);
  });
  it("calculateQualityScore for mixed outcomes", () => {
    const dt = new DecisionTracker();
    dt.record({ timestamp: Date.now(), strategy: CogStrategy.Focused, decisionType: "", outcome: "passed", reviewPassed: true, correctionsNeeded: 0 });
    dt.record({ timestamp: Date.now(), strategy: CogStrategy.Focused, decisionType: "", outcome: "failed", reviewPassed: false, correctionsNeeded: 1 });
    expect(dt.calculateQualityScore()).toBeGreaterThan(0);
    expect(dt.calculateQualityScore()).toBeLessThan(100);
  });
});
