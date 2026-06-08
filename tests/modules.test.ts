import { describe, it, expect } from "vitest";
import { GoalTracker } from "../src/modules/volition/goal_tracker";
import { IntentionBuffer } from "../src/modules/volition/intention_buffer";
import { SelfMonitor } from "../src/modules/observation/self_monitor";
import { AnomalyDetectorV2 } from "../src/modules/observation/anomaly_detector";
import { ConsistencyChecker } from "../src/verification/consistency";

// ── GoalTracker ───────────────────────────────────────────────────────

describe("GoalTracker", () => {
  it("adds goals with description and zero progress", () => {
    const tracker = new GoalTracker();
    tracker.add("g1", "Improve coverage");
    const active = tracker.active();
    expect(active).toHaveLength(1);
    expect(active[0].id).toBe("g1");
    expect(active[0].description).toBe("Improve coverage");
    expect(active[0].progress).toBe(0);
  });

  it("updates goal progress within 0-1 bounds", () => {
    const tracker = new GoalTracker();
    tracker.add("g1", "test");
    tracker.update("g1", 0.5);
    expect(tracker.active()[0].progress).toBe(0.5);
  });

  it("clamps progress to [0, 1]", () => {
    const tracker = new GoalTracker();
    tracker.add("g1", "task");
    tracker.update("g1", 1.5);
    // progress clamped to 1, goal completed so active() excludes it
    expect(tracker.active()).toHaveLength(0);
    // reset progress
    tracker.update("g1", -0.5);
    expect(tracker.active()[0].progress).toBe(0);
  });

  it("update for nonexistent goal is no-op", () => {
    const tracker = new GoalTracker();
    tracker.add("g1", "test");
    tracker.update("nonexistent", 0.8);
    expect(tracker.active()).toHaveLength(1);
  });

  it("active returns only incomplete goals", () => {
    const tracker = new GoalTracker();
    tracker.add("g1", "task1");
    tracker.add("g2", "task2");
    tracker.update("g1", 1);
    const active = tracker.active();
    expect(active).toHaveLength(1);
    expect(active[0].id).toBe("g2");
  });
});

// ── IntentionBuffer ───────────────────────────────────────────────────

describe("IntentionBuffer", () => {
  it("pushes and pops intentions in FIFO order", () => {
    const buf = new IntentionBuffer();
    buf.push("a");
    buf.push("b");
    expect(buf.pop()).toBe("a");
    expect(buf.pop()).toBe("b");
    expect(buf.pop()).toBeUndefined();
  });

  it("peek shows first without removing", () => {
    const buf = new IntentionBuffer();
    buf.push("first");
    expect(buf.peek()).toBe("first");
    expect(buf.peek()).toBe("first"); // still there
    expect(buf.pop()).toBe("first");
  });

  it("caps at 20 intentions", () => {
    const buf = new IntentionBuffer();
    for (let i = 0; i < 25; i++) buf.push(`intent_${i}`);
    expect(buf.pop()).toBe("intent_5"); // first 5 were shifted out
  });
});

// ── SelfMonitor ───────────────────────────────────────────────────────

describe("SelfMonitor", () => {
  it("records metrics with timestamp", () => {
    const monitor = new SelfMonitor();
    monitor.record("cpu", 0.5);
    monitor.record("cpu", 0.7);
    expect(monitor.average("cpu")).toBeCloseTo(0.6, 5);
  });

  it("average returns 0 for unknown metric", () => {
    const monitor = new SelfMonitor();
    expect(monitor.average("unknown")).toBe(0);
  });

  it("records multiple metric types", () => {
    const monitor = new SelfMonitor();
    monitor.record("cpu", 0.3);
    monitor.record("mem", 0.8);
    monitor.record("cpu", 0.5);
    expect(monitor.average("cpu")).toBeCloseTo(0.4, 5);
    expect(monitor.average("mem")).toBeCloseTo(0.8, 5);
  });
});

// ── AnomalyDetectorV2 ─────────────────────────────────────────────────

describe("AnomalyDetectorV2", () => {
  it("detects anomaly with z-score > threshold", () => {
    const detector = new AnomalyDetectorV2();
    detector.train([1, 2, 1.5, 2.5, 2, 1]);
    // A value of 10 should be anomalous (way beyond 2 std)
    expect(detector.isAnomaly(10)).toBe(true);
  });

  it("returns false for normal values", () => {
    const detector = new AnomalyDetectorV2();
    detector.train([1, 2, 1.5, 2.5, 2, 1]);
    expect(detector.isAnomaly(1.8)).toBe(false);
  });

  it("returns false before training", () => {
    const detector = new AnomalyDetectorV2();
    expect(detector.isAnomaly(999)).toBe(false);
  });

  it("uses custom threshold", () => {
    const detector = new AnomalyDetectorV2();
    detector.train([1, 2, 1.5, 2.5, 2, 1]);
    // With very high threshold, almost nothing is anomalous
    expect(detector.isAnomaly(10, 100)).toBe(false);
  });
});

// ── ConsistencyChecker ────────────────────────────────────────────────

describe("ConsistencyChecker", () => {
  it("reports consistent when variance is low", () => {
    const checker = new ConsistencyChecker();
    const result = checker.check([
      { output: "a", confidence: 0.8 },
      { output: "b", confidence: 0.82 },
      { output: "c", confidence: 0.79 },
    ]);
    expect(result.consistent).toBe(true);
  });

  it("reports inconsistent when variance is high", () => {
    const checker = new ConsistencyChecker();
    const result = checker.check([
      { output: "a", confidence: 0.9 },
      { output: "b", confidence: 0.1 },
      { output: "c", confidence: 0.5 },
    ]);
    expect(result.consistent).toBe(false);
  });

  it("single result is always consistent", () => {
    const checker = new ConsistencyChecker();
    const result = checker.check([{ output: "a", confidence: 0.5 }]);
    expect(result.consistent).toBe(true);
    expect(result.variance).toBe(0);
  });

  it("empty array is consistent", () => {
    const checker = new ConsistencyChecker();
    const result = checker.check([]);
    expect(result.consistent).toBe(true);
    expect(result.variance).toBe(0);
  });
});
