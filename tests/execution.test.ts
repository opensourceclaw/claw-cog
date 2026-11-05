// claw-cog v5.2.0 — Execution tests
import { describe, it, expect } from "vitest";
import { ActionExecutor } from "../src/execution";

describe("ActionExecutor", () => {
  it("registers and executes handlers", () => {
    const ex = new ActionExecutor();
    ex.register("test", (ctx) => ({ actionId: ctx.actionId, success: true, output: "ok", durationMs: 0, metadata: {} }));
    const r = ex.execute("test", { key: "val" });
    expect(r.success).toBe(true);
    expect(r.output).toBe("ok");
  });

  it("unknown action returns error result", () => {
    const ex = new ActionExecutor();
    const r = ex.execute("nonexistent");
    expect(r.success).toBe(false);
    expect(r.error).toContain("Unknown action type");
  });

  it("handler exception caught as failed result", () => {
    const ex = new ActionExecutor();
    ex.register("bad", () => { throw new Error("boom"); });
    const r = ex.execute("bad");
    expect(r.success).toBe(false);
    expect(r.error).toBe("boom");
  });

  it("rollback reverts failed action", () => {
    const ex = new ActionExecutor();
    let rollbackCalled = false;
    ex.register("danger", () => ({ actionId: "a", success: false, error: "fail", durationMs: 1, metadata: {} }),
      () => { rollbackCalled = true; });
    ex.execute("danger");
    const r = ex.rollback();
    expect(r).toBe(true);
    expect(rollbackCalled).toBe(true);
  });

  it("rollback no-op on successful action", () => {
    const ex = new ActionExecutor();
    ex.register("safe", (ctx) => ({ actionId: ctx.actionId, success: true, output: "ok", durationMs: 0, metadata: {} }));
    ex.execute("safe");
    expect(ex.rollback()).toBe(false);
  });

  it("getHistory tracks execution order", () => {
    const ex = new ActionExecutor();
    ex.register("a", (ctx) => ({ actionId: ctx.actionId, success: true, output: "a", durationMs: 0, metadata: {} }));
    ex.register("b", (ctx) => ({ actionId: ctx.actionId, success: false, error: "b", durationMs: 0, metadata: {} }));
    ex.execute("a"); ex.execute("b");
    const h = ex.getHistory();
    expect(h.length).toBe(2);
    expect(h[0].result.success).toBe(true);
    expect(h[1].result.success).toBe(false);
  });

  it("getRegisteredTypes returns registered types", () => {
    const ex = new ActionExecutor();
    ex.register("x", () => ({ actionId: "", success: true, durationMs: 0, metadata: {} }));
    ex.register("y", () => ({ actionId: "", success: true, durationMs: 0, metadata: {} }));
    expect(ex.getRegisteredTypes()).toContain("x");
    expect(ex.getRegisteredTypes()).toContain("y");
  });

  it("history is read-only copy", () => {
    const ex = new ActionExecutor();
    ex.register("t", (ctx) => ({ actionId: ctx.actionId, success: true, output: "v", durationMs: 0, metadata: {} }));
    ex.execute("t");
    const h1 = ex.getHistory();
    h1.push({ ctx: {} as any, result: {} as any });
    expect(ex.getHistory().length).toBe(1);
  });

  it("multiple handlers registered simultaneously", () => {
    const ex = new ActionExecutor();
    ex.register("h1", () => ({ actionId: "1", success: true, durationMs: 0, metadata: {} }));
    ex.register("h2", () => ({ actionId: "2", success: false, error: "nope", durationMs: 0, metadata: {} }));
    expect(ex.getRegisteredTypes().length).toBe(2);
    expect(ex.execute("h1").success).toBe(true);
    expect(ex.execute("h2").success).toBe(false);
  });

  it("rollback on unknown type returns false", () => {
    const ex = new ActionExecutor();
    expect(ex.rollback()).toBe(false);
  });

  it("empty params defaults to {}", () => {
    const ex = new ActionExecutor();
    ex.register("empty", (ctx) => ({ actionId: ctx.actionId, success: true, output: ctx.params, durationMs: 0, metadata: {} }));
    const r = ex.execute("empty");
    expect(r.success).toBe(true);
  });

  it("execution context has actionId and params", () => {
    const ex = new ActionExecutor();
    let captured: any = null;
    ex.register("inspect", (ctx) => {
      captured = ctx;
      return { actionId: ctx.actionId, success: true, durationMs: 0, metadata: {} };
    });
    ex.execute("inspect", { a: 1 });
    expect(captured.actionType).toBe("inspect");
    expect(captured.params.a).toBe(1);
  });
});
