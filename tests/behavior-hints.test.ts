/**
 * claw-cog v6.3.0 — BehaviorHints tests
 */

import { describe, it, expect } from "vitest";
import { BehaviorHints } from "../src/monitoring/behavior-hints.js";
import type { LoadEstimate } from "../src/monitoring/load-estimator.js";
import type { AlertEvent } from "../src/monitoring/load-threshold.js";

function makeEst(score: number): LoadEstimate {
  return { level: "normal", score, breakdown: { attention: 0, memory: 0, complexity: 0, metacognitive: 0 }, timestamp: Date.now() };
}

describe("BehaviorHints", () => {
  const hints = new BehaviorHints();

  it("returns empty at normal load", () => {
    expect(hints.suggest(makeEst(0.3)).length).toBe(0);
  });

  it("returns simplify hint at warning level", () => {
    const r = hints.suggest(makeEst(0.75));
    expect(r.some(h => h.type === "simplify")).toBe(true);
  });

  it("returns compact + defer at overload", () => {
    const r = hints.suggest(makeEst(0.9));
    expect(r.some(h => h.type === "compact")).toBe(true);
    expect(r.some(h => h.type === "defer")).toBe(true);
  });

  it("alert boosts priority", () => {
    const alert: AlertEvent = { level: "warning", previousLevel: "normal", crossedAt: Date.now(), loadScore: 0.75, message: "test" };
    const r = hints.suggest(makeEst(0.75), alert);
    expect(r[0].priority).toBeGreaterThan(0.75);
  });

  it("sudden spike gives max priority defer", () => {
    const alert: AlertEvent = { level: "overload", previousLevel: "normal", crossedAt: Date.now(), loadScore: 0.9, message: "spike" };
    const r = hints.suggest(makeEst(0.9), alert);
    const defer = r.find(h => h.type === "defer");
    expect(defer!.priority).toBe(1);
  });
});
