/**
 * claw-cog v6.3.0 — LoadEstimator tests
 */

import { describe, it, expect } from "vitest";
import { LoadEstimator } from "../src/monitoring/load-estimator.js";

function makeC0(overrides: any = {}) { return { patterns: ["test"], activation: 0.5, anomalies: [], ...overrides }; }
function makeC1(overrides: any = {}) { return { relevance: 0.6, confidence: 0.7, associations: ["a", "b"], intent: "test", ...overrides }; }
function makeC2(overrides: any = {}) { return { metacognitiveConfidence: 0.8, shouldProceed: true, governance: { allowed: true, reason: "", risk: "low", layer: 2 }, reflection: "", calibrated: true, ...overrides }; }

describe("LoadEstimator", () => {
  const estimator = new LoadEstimator();

  it("estimate with full C0/C1/C2 data", () => {
    const r = estimator.estimate(makeC0(), makeC1(), makeC2());
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(1);
    expect(["normal", "warning", "overload"]).toContain(r.level);
  });

  it("estimate with partial data (some undefined)", () => {
    const r = estimator.estimate(makeC0(), undefined, undefined);
    expect(r.breakdown.attention).toBeGreaterThan(0);
    expect(r.breakdown.memory).toBe(0);
    expect(r.breakdown.metacognitive).toBe(0);
  });

  it("estimate with no data (all undefined)", () => {
    const r = estimator.estimate();
    expect(r.score).toBe(0);
    expect(r.level).toBe("normal");
  });

  it("score calculation correctness (high activation)", () => {
    const r = estimator.estimate(makeC0({ activation: 1, patterns: ["a","b","c","d","e"] }), makeC1({ associations: Array(10).fill("x") }), makeC2({ metacognitiveConfidence: 0 }));
    expect(r.score).toBeGreaterThan(0.7);
  });

  it("level classification boundaries", () => {
    expect(estimator.estimate(makeC0({ activation: 0.1 })).level).toBe("normal");
    const high = estimator.estimate(makeC0({ activation: 1, patterns: ["a","b","c","d","e"] }), makeC1({ associations: Array(10).fill("x") }), makeC2({ metacognitiveConfidence: 0 }));
    expect(["warning", "overload"]).toContain(high.level);
  });

  it("configurable weights", () => {
    const w = new LoadEstimator({ attention: 0.9, memory: 0, complexity: 0, metacognitive: 0.1 });
    const r = w.estimate(makeC0({ activation: 1 }));
    expect(r.breakdown.attention).toBe(0.7);
  });
});
