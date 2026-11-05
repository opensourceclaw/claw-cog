// claw-cog v5.3.0 — Execution module comprehensive tests
import { describe, it, expect, beforeEach } from "vitest";
import { ExecutionContextManager } from "../src/execution/context";
import { ResultCollector } from "../src/execution/result";
import { ExecutionRollback } from "../src/execution/rollback";

describe("ExecutionContextManager", () => {
  let manager: ExecutionContextManager;

  beforeEach(() => {
    manager = new ExecutionContextManager();
  });

  it("creates execution context", () => {
    const ctx = manager.create("session-1", "agent-1");
    expect(ctx.sessionId).toBe("session-1");
    expect(ctx.agentId).toBe("agent-1");
    expect(ctx.startTime).toBeDefined();
    expect(ctx.state).toEqual({});
  });

  it("creates context with environment", () => {
    const ctx = manager.create("session-2", "agent-1", { NODE_ENV: "test" });
    expect(ctx.environment.NODE_ENV).toBe("test");
  });

  it("gets context by session", () => {
    manager.create("session-3", "agent-1");
    const ctx = manager.get("session-3");
    expect(ctx).toBeDefined();
    expect(ctx?.sessionId).toBe("session-3");
  });

  it("returns undefined for unknown session", () => {
    const ctx = manager.get("unknown");
    expect(ctx).toBeUndefined();
  });

  it("updates context state", () => {
    manager.create("session-4", "agent-1");
    manager.update("session-4", "counter", 1);
    const ctx = manager.get("session-4");
    expect(ctx?.state.counter).toBe(1);
  });

  it("ignores update for unknown session", () => {
    manager.update("unknown", "key", "value");
    expect(manager.activeCount).toBe(0);
  });

  it("completes and removes context", () => {
    manager.create("session-5", "agent-1");
    expect(manager.activeCount).toBe(1);
    manager.complete("session-5");
    expect(manager.activeCount).toBe(0);
  });

  it("tracks active count", () => {
    expect(manager.activeCount).toBe(0);
    manager.create("s1", "a1");
    manager.create("s2", "a2");
    expect(manager.activeCount).toBe(2);
  });
});

describe("ResultCollector", () => {
  let collector: ResultCollector;

  beforeEach(() => {
    collector = new ResultCollector();
  });

  it("records execution result", () => {
    const result = collector.record({
      success: true,
      output: "done",
      durationMs: 100,
    });
    expect(result.success).toBe(true);
    expect(result.output).toBe("done");
    expect(result.layer).toBe("C1"); // default
  });

  it("records result with all params", () => {
    const result = collector.record({
      success: false,
      output: "",
      error: "failed",
      durationMs: 50,
      metadata: { key: "value" },
      layer: "C2",
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe("failed");
    expect(result.layer).toBe("C2");
    expect(result.metadata.key).toBe("value");
  });

  it("returns batch summary", () => {
    collector.record({ success: true, output: "a", durationMs: 10 });
    collector.record({ success: true, output: "b", durationMs: 20 });
    collector.record({ success: false, output: "", error: "e", durationMs: 5 });

    const batch = collector.batchSummary();
    expect(batch.total).toBe(3);
    expect(batch.succeeded).toBe(2);
    expect(batch.failed).toBe(1);
    expect(batch.totalDurationMs).toBe(35);
  });

  it("calculates success rate", () => {
    collector.record({ success: true, output: "", durationMs: 0 });
    collector.record({ success: true, output: "", durationMs: 0 });
    collector.record({ success: false, output: "", durationMs: 0 });
    expect(collector.successRate()).toBeCloseTo(0.67, 1);
  });

  it("returns 1 for empty results", () => {
    expect(collector.successRate()).toBe(1);
  });

  it("calculates average duration", () => {
    collector.record({ success: true, output: "", durationMs: 100 });
    collector.record({ success: true, output: "", durationMs: 200 });
    expect(collector.averageDuration()).toBe(150);
  });

  it("returns 0 for empty average", () => {
    expect(collector.averageDuration()).toBe(0);
  });

  it("reset clears all results", () => {
    collector.record({ success: true, output: "", durationMs: 0 });
    collector.reset();
    const batch = collector.batchSummary();
    expect(batch.total).toBe(0);
  });
});

describe("ExecutionRollback", () => {
  let rollback: ExecutionRollback;

  beforeEach(() => {
    rollback = new ExecutionRollback();
  });

  it("creates save point", () => {
    const point = rollback.save("init", { value: 1 });
    expect(point.label).toBe("init");
    expect(point.state.value).toBe(1);
    expect(point.id).toBeDefined();
    expect(point.timestamp).toBeDefined();
  });

  it("rolls back to most recent point", () => {
    rollback.save("p1", { a: 1 });
    rollback.save("p2", { b: 2 });

    const point = rollback.rollback();
    expect(point?.label).toBe("p2");
    expect(rollback.pointCount).toBe(1);
  });

  it("returns null when no points", () => {
    const point = rollback.rollback();
    expect(point).toBeNull();
  });

  it("rolls back to specific label", () => {
    rollback.save("start", { step: 0 });
    rollback.save("middle", { step: 1 });
    rollback.save("end", { step: 2 });

    const point = rollback.rollbackTo("middle");
    expect(point?.label).toBe("middle");
    expect(rollback.pointCount).toBe(1); // only "start" left
  });

  it("returns null for unknown label", () => {
    rollback.save("known", { v: 1 });
    const point = rollback.rollbackTo("unknown");
    expect(point).toBeNull();
    expect(rollback.pointCount).toBe(1);
  });

  it("lists all points", () => {
    rollback.save("a", { x: 1 });
    rollback.save("b", { x: 2 });
    const list = rollback.list();
    expect(list.length).toBe(2);
  });

  it("checks if rollback is available", () => {
    expect(rollback.canRollback()).toBe(false);
    rollback.save("p", {});
    expect(rollback.canRollback()).toBe(true);
  });

  it("clears all points", () => {
    rollback.save("a", {});
    rollback.save("b", {});
    rollback.clear();
    expect(rollback.pointCount).toBe(0);
  });

  it("limits max points", () => {
    const limited = new ExecutionRollback(3);
    for (let i = 0; i < 5; i++) {
      limited.save(`point-${i}`, { i });
    }
    expect(limited.pointCount).toBe(3);
  });
});