/**
 * claw-cog v6.3.0 — LoadThreshold tests
 */

import { describe, it, expect } from "vitest";
import { LoadThreshold } from "../src/monitoring/load-threshold.js";
import type { LoadEstimate } from "../src/monitoring/load-estimator.js";

function makeEst(score: number): LoadEstimate {
  return { level: "normal", score, breakdown: { attention: 0, memory: 0, complexity: 0, metacognitive: 0 }, timestamp: Date.now() };
}

describe("LoadThreshold", () => {
  it("returns AlertEvent on level change", () => {
    const th = new LoadThreshold();
    const alert = th.evaluate(makeEst(0.9));
    expect(alert).not.toBeNull();
    expect(alert!.level).toBe("overload");
  });

  it("returns null when level unchanged", () => {
    const th = new LoadThreshold();
    th.evaluate(makeEst(0.9));
    const alert = th.evaluate(makeEst(0.88));
    expect(alert).toBeNull();
  });

  it("previousLevel tracks across calls", () => {
    const th = new LoadThreshold();
    th.evaluate(makeEst(0.9));
    expect(th.getPreviousLevel()).toBe("overload");
  });

  it("custom threshold config", () => {
    const th = new LoadThreshold({ warning: 0.3, overload: 0.5 });
    const alert = th.evaluate(makeEst(0.4));
    expect(alert!.level).toBe("warning");
  });

  it("default thresholds work", () => {
    const th = new LoadThreshold();
    expect(th.evaluate(makeEst(0.3))).toBeNull(); // normal
    expect(th.evaluate(makeEst(0.8))).not.toBeNull(); // warning->overload
  });
});
