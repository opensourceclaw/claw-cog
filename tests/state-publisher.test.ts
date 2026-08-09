/**
 * claw-cog v6.2.0 — StatePublisher tests
 */

import { describe, it, expect, vi } from "vitest";
import { StatePublisher } from "../src/visualization/state-publisher.js";
import type { CognitiveSnapshot } from "../src/visualization/state-snapshot.js";

const fakeSnapshot: CognitiveSnapshot = {
  c0: { patterns: [], activation: 0, anomalies: [] },
  c1: { relevance: 0, confidence: 0, associations: [], intent: "" },
  c2: { metacognitiveConfidence: 0, shouldProceed: false, governance: { allowed: false, reason: "", risk: "low", layer: 0 }, reflection: "", calibrated: false },
  metaD: null,
  consciousnessLevel: "C0",
  timestamp: Date.now(),
};

describe("StatePublisher", () => {
  it("subscribes and unsubscribes", () => {
    const pub = new StatePublisher();
    const cb = vi.fn();
    pub.subscribe("test", cb);
    expect(pub.subscriberCount).toBe(1);
    pub.unsubscribe("test");
    expect(pub.subscriberCount).toBe(0);
  });

  it("publishes to multiple subscribers", () => {
    const pub = new StatePublisher();
    const cb1 = vi.fn();
    const cb2 = vi.fn();
    pub.subscribe("a", cb1);
    pub.subscribe("b", cb2);
    pub.publish(fakeSnapshot);
    expect(cb1).toHaveBeenCalledTimes(1);
    expect(cb2).toHaveBeenCalledTimes(1);
  });

  it("one failing subscriber does not block others", () => {
    const pub = new StatePublisher();
    const bad = vi.fn(() => { throw new Error("boom"); });
    const good = vi.fn();
    pub.subscribe("bad", bad);
    pub.subscribe("good", good);
    pub.publish(fakeSnapshot);
    expect(bad).toHaveBeenCalledTimes(1);
    expect(good).toHaveBeenCalledTimes(1);
  });

  it("subscriberCount works", () => {
    const pub = new StatePublisher();
    expect(pub.subscriberCount).toBe(0);
    pub.subscribe("x", () => {});
    expect(pub.subscriberCount).toBe(1);
  });

  it("unsubscribe non-existent id is a no-op", () => {
    const pub = new StatePublisher();
    expect(() => pub.unsubscribe("nonexistent")).not.toThrow();
    expect(pub.subscriberCount).toBe(0);
  });

  it("re-subscribe same id replaces callback", () => {
    const pub = new StatePublisher();
    const cb1 = vi.fn();
    const cb2 = vi.fn();
    pub.subscribe("x", cb1);
    pub.subscribe("x", cb2);
    pub.publish(fakeSnapshot);
    expect(cb1).not.toHaveBeenCalled();
    expect(cb2).toHaveBeenCalledTimes(1);
    expect(pub.subscriberCount).toBe(1);
  });
});
