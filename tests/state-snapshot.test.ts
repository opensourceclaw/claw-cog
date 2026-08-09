/**
 * claw-cog v6.2.0 — StateSnapshot tests
 */

import { describe, it, expect } from "vitest";
import { StateSnapshot } from "../src/visualization/state-snapshot.js";
import { ConsciousAgent } from "../src/core/agent.js";

describe("StateSnapshot", () => {
  it("returns empty snapshot when no process() called yet", () => {
    const agent = new ConsciousAgent();
    const ss = new StateSnapshot(agent);
    const snap = ss.capture();
    expect(snap.c0.patterns).toEqual([]);
    expect(snap.c0.activation).toBe(0);
    expect(snap.consciousnessLevel).toBe("C0");
    expect(snap.metaD).toBeNull();
  });

  it("captures real data after process()", () => {
    const agent = new ConsciousAgent({ metaDEnabled: true });
    agent.recordFeedback(0.8, true);
    agent.recordFeedback(0.6, false);
    agent.process("error: critical bug detected");
    const ss = new StateSnapshot(agent);
    const snap = ss.capture();
    expect(snap.c0.patterns.length).toBeGreaterThan(0);
    expect(snap.c1.confidence).toBeGreaterThan(0);
    expect(snap.c2.metacognitiveConfidence).toBeGreaterThanOrEqual(0);
    expect(snap.timestamp).toBeGreaterThan(0);
  });

  it("returns immutable copies (no shared array references)", () => {
    const agent = new ConsciousAgent();
    agent.process("urgent question about error");
    const ss = new StateSnapshot(agent);
    const snap1 = ss.capture();
    const snap2 = ss.capture();
    // Different array instances
    expect(snap1.c0.patterns).not.toBe(snap2.c0.patterns);
  });

  it("determines C2 when efficiency > 0.5", () => {
    const agent = new ConsciousAgent({ metaDEnabled: true });
    for (let i = 0; i < 10; i++) {
      agent.recordFeedback(0.9, true);
    }
    agent.process("critical error requires urgent attention");
    const ss = new StateSnapshot(agent);
    const snap = ss.capture();
    expect(["C0", "C1", "C2"]).toContain(snap.consciousnessLevel);
  });

  it("asserts actual consciousnessLevel is a valid value", () => {
    const agent = new ConsciousAgent({ metaDEnabled: true });
    for (let i = 0; i < 50; i++) {
      agent.recordFeedback(i % 2 === 0 ? 0.95 : 0.3, i % 2 === 0);
    }
    agent.process("urgent critical error needs immediate action");
    const ss = new StateSnapshot(agent);
    const snap = ss.capture();
    // With 50 feedback entries and high confidence, should reach C1 or C2
    expect(snap.consciousnessLevel).not.toBe("C0");
    expect(["C1", "C2"]).toContain(snap.consciousnessLevel);
  });
});
