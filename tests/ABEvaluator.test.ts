import { describe, it, expect } from "vitest";
import { ABEvaluator } from "../src/strategy/ABEvaluator";

describe("ABEvaluator", () => {
  const evaluator = new ABEvaluator();

  it("assignGroup alternates between control and treatment", () => {
    const groups: string[] = [];
    for (let i = 0; i < 10; i++) {
      groups.push(evaluator.assignGroup());
    }
    expect(groups[0]).toBe("control");
    expect(groups[1]).toBe("treatment");
    // Should alternate
    for (let i = 2; i < groups.length; i++) {
      expect(groups[i]).not.toBe(groups[i - 1]);
    }
  });

  it("recordResult stores scores for control group", () => {
    const e = new ABEvaluator();
    e.recordResult("control", 0.8);
    e.recordResult("control", 0.9);
    const result = e.compare();
    expect(result.control.count).toBe(2);
    expect(result.control.avgScore).toBeCloseTo(0.85);
  });

  it("recordResult stores scores for treatment group", () => {
    const e = new ABEvaluator();
    e.recordResult("treatment", 0.7);
    e.recordResult("treatment", 0.5);
    const result = e.compare();
    expect(result.treatment.count).toBe(2);
    expect(result.treatment.avgScore).toBeCloseTo(0.6);
  });

  it("compare returns correct ABResult structure", () => {
    const e = new ABEvaluator();
    e.recordResult("control", 0.5);
    e.recordResult("treatment", 0.9);
    const result = e.compare();
    expect(result).toHaveProperty("control");
    expect(result).toHaveProperty("treatment");
    expect(result).toHaveProperty("winner");
    expect(result).toHaveProperty("confidence");
    expect(result).toHaveProperty("sampleSize");
    expect(result.sampleSize).toBe(2);
  });

  it("compare returns 0 averages when no scores recorded", () => {
    const e = new ABEvaluator();
    const result = e.compare();
    expect(result.control.avgScore).toBe(0);
    expect(result.treatment.avgScore).toBe(0);
    expect(result.sampleSize).toBe(0);
  });

  it("compare detects treatment as winner when treatment has higher score", () => {
    const e = new ABEvaluator();
    e.recordResult("control", 0.3);
    e.recordResult("control", 0.4);
    e.recordResult("treatment", 0.9);
    e.recordResult("treatment", 0.8);
    const result = e.compare();
    expect(result.winner).toBe("treatment");
  });

  it("compare detects control as winner when control has higher score", () => {
    const e = new ABEvaluator();
    e.recordResult("control", 0.9);
    e.recordResult("control", 0.8);
    e.recordResult("treatment", 0.3);
    e.recordResult("treatment", 0.4);
    const result = e.compare();
    expect(result.winner).toBe("control");
  });
});
