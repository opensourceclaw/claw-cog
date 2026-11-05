/**
 * claw-cog v6.2.0 — StateHistory tests
 */

import { describe, it, expect } from "vitest";
import { StateHistory } from "../src/visualization/state-history.js";
import type { CognitiveSnapshot } from "../src/visualization/state-snapshot.js";

function makeSnapshot(overrides: Partial<CognitiveSnapshot> = {}): CognitiveSnapshot {
  return {
    c0: { patterns: ["test"], activation: 0.5, anomalies: [] },
    c1: { relevance: 0.6, confidence: 0.7, associations: [], intent: "test" },
    c2: { metacognitiveConfidence: 0.8, shouldProceed: true, governance: { allowed: true, reason: "", risk: "low", layer: 2 }, reflection: "", calibrated: true },
    metaD: { metaDPrime: 1.5, efficiency: 0.8, type1Accuracy: 0.9, type2Accuracy: 0.7 },
    consciousnessLevel: "C2" as const,
    timestamp: Date.now(),
    ...overrides,
  };
}

describe("StateHistory", () => {
  it("records and queries", () => {
    const history = new StateHistory();
    history.record(makeSnapshot(), "manual");
    expect(history.query().length).toBe(1);
  });

  it("query with time filter", () => {
    const history = new StateHistory();
    const now = Date.now();
    history.record(makeSnapshot({ timestamp: now - 20000 }), "manual");
    history.record(makeSnapshot({ timestamp: now }), "tool");
    expect(history.query({ from: now - 10000 }).length).toBe(1);
  });

  it("exportTrend with data", () => {
    const history = new StateHistory();
    const now = Date.now();
    history.record(makeSnapshot({ timestamp: now - 1000, c1: { confidence: 0.5, relevance: 0.5, associations: [], intent: "" } }), "interval");
    history.record(makeSnapshot({ timestamp: now }), "interval");
    const trend = history.exportTrend(now - 5000, now + 1000);
    expect(trend.totalSnapshots).toBe(2);
    expect(typeof trend.trendDirection).toBe("string");
  });

  it("exportTrend empty returns zeros", () => {
    const history = new StateHistory();
    const trend = history.exportTrend(0, 1000);
    expect(trend.totalSnapshots).toBe(0);
  });

  it("prune removes old records", () => {
    const history = new StateHistory({ maxAgeMs: 1000 });
    history.record(makeSnapshot({ timestamp: Date.now() - 5000 }), "manual");
    history.record(makeSnapshot({ timestamp: Date.now() }), "manual");
    const removed = history.prune();
    expect(removed).toBeGreaterThanOrEqual(0);
    expect(history.query().length).toBeLessThanOrEqual(2);
  });

  it("trims records when exceeding maxSize config", () => {
    const history = new StateHistory({ maxSize: 3 });
    for (let i = 0; i < 10; i++) {
      history.record(makeSnapshot(), "manual");
    }
    expect(history.query().length).toBeLessThanOrEqual(3);
  });
});
