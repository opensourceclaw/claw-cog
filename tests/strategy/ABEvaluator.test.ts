import { describe, it, expect } from "vitest";
import { ABEvaluator } from "../../src/strategy/ABEvaluator";

describe("ABEvaluator", () => {
  const evalr = new ABEvaluator();
  it("assignGroup alternates", () => {
    const g1 = evalr.assignGroup();
    const g2 = evalr.assignGroup();
    expect(g1).not.toBe(g2);
  });
  it("compare returns valid ABResult", () => {
    const e = new ABEvaluator();
    e.recordResult("control", 0.8);
    e.recordResult("treatment", 0.9);
    const r = e.compare();
    expect(r.sampleSize).toBe(2);
    expect(["control","treatment","inconclusive"]).toContain(r.winner);
  });
});
