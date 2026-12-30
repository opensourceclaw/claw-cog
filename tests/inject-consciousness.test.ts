import { describe, it, expect, afterEach, vi } from "vitest";
import { TsBridge } from "../openclaw_plugin/src/bridge";
import plugin from "../openclaw_plugin/src/index";

const metaShape = {
  metaDPrime: 0.75,
  meanConfidence: 0.7,
  confidenceVariance: 0.04,
  type1Accuracy: 0.82,
  calibrationScore: 0.61,
};

afterEach(() => vi.restoreAllMocks());

function realBridgeWithData(): TsBridge {
  const bridge = new TsBridge();
  const agent = (bridge as any).agent;
  agent.recordFeedback(0.9, true);
  agent.recordFeedback(0.8, true);
  agent.recordFeedback(0.2, false);
  agent.recordFeedback(0.3, false);
  return bridge;
}

describe("TsBridge.injectConsciousness", () => {
  it("new/uncalibrated bridge is silent: {injected:false, context:null}", async () => {
    const bridge = new TsBridge();
    expect(await bridge.injectConsciousness()).toEqual({ injected: false, context: null });
  });

  it("with calibration data: renders meta-d', confidence calibration, temporal awareness, guidance", async () => {
    const bridge = realBridgeWithData();
    vi.spyOn(bridge, "getTemporalState").mockResolvedValue({
      sessionStart: 0,
      sessionElapsedMs: 987654,
      temporalAwareness: "evening",
      dayProgress: 0.5,
    });
    const r = await bridge.injectConsciousness();
    expect(r.injected).toBe(true);
    expect(typeof r.context).toBe("string");
    const ctx = r.context!;
    expect(ctx).toContain("meta-d'");
    expect(ctx).toMatch(/meta-d': -?\d+\.\d{3} \(samples: 4, window: 4\)/);
    expect(ctx).toContain("Confidence calibration:");
    expect(ctx).toContain("Temporal awareness: evening");
    expect(ctx).toContain("Guidance:");
    expect(ctx).not.toContain("987654"); // elapsed ms is never rendered
    expect(ctx.length).toBeLessThanOrEqual(2000);
  });

  it("is deterministic for the same state (two calls → identical bytes)", async () => {
    const bridge = realBridgeWithData();
    vi.spyOn(bridge, "getTemporalState").mockResolvedValue({
      sessionStart: 0,
      sessionElapsedMs: 1,
      temporalAwareness: "morning",
      dayProgress: 0.3,
    });
    const a = await bridge.injectConsciousness();
    const b = await bridge.injectConsciousness();
    expect(a).toEqual(b);
  });

  it("sampleSize === 0 or windowSize === 0 → no injection", async () => {
    const bridge = new TsBridge();
    vi.spyOn(bridge, "getMetaDReport").mockResolvedValue({
      ...metaShape,
      sampleSize: 0,
      windowSize: 0,
    } as any);
    expect(await bridge.injectConsciousness()).toEqual({ injected: false, context: null });

    vi.spyOn(bridge, "getMetaDReport").mockResolvedValue({
      ...metaShape,
      sampleSize: 5,
      windowSize: 0,
    } as any);
    expect(await bridge.injectConsciousness()).toEqual({ injected: false, context: null });
  });

  it("includes report warning when present", async () => {
    const bridge = new TsBridge();
    vi.spyOn(bridge, "getMetaDReport").mockResolvedValue({
      ...metaShape,
      sampleSize: 3,
      windowSize: 3,
      warning: "low sample size",
    } as any);
    vi.spyOn(bridge, "getTemporalState").mockResolvedValue({
      sessionStart: 0,
      sessionElapsedMs: 0,
      temporalAwareness: "night",
      dayProgress: 0.9,
    });
    const r = await bridge.injectConsciousness();
    expect(r.injected).toBe(true);
    expect(r.context).toContain("warning: low sample size");
  });

  it("caps the rendered context at 2000 chars", async () => {
    const bridge = new TsBridge();
    vi.spyOn(bridge, "getMetaDReport").mockResolvedValue({
      ...metaShape,
      sampleSize: 3,
      windowSize: 3,
      warning: "w".repeat(5000),
    } as any);
    vi.spyOn(bridge, "getTemporalState").mockResolvedValue({
      sessionStart: 0,
      sessionElapsedMs: 0,
      temporalAwareness: "night",
      dayProgress: 0.9,
    });
    const r = await bridge.injectConsciousness();
    expect(r.injected).toBe(true);
    expect(r.context!.length).toBe(2000);
  });

  it("autoInject:false disables injection even with data", async () => {
    const bridge = new TsBridge({ autoInject: false });
    (bridge as any).agent.recordFeedback(0.8, true);
    expect(await bridge.injectConsciousness()).toEqual({ injected: false, context: null });
  });

  it("hook integration: real bridge data yields prependSystemContext", async () => {
    vi.spyOn(TsBridge.prototype, "getMetaDReport").mockResolvedValue({
      ...metaShape,
      sampleSize: 4,
      windowSize: 4,
    } as any);
    vi.spyOn(TsBridge.prototype, "getTemporalState").mockResolvedValue({
      sessionStart: 0,
      sessionElapsedMs: 0,
      temporalAwareness: "afternoon",
      dayProgress: 0.6,
    });
    const hooks = new Map<string, (...args: any[]) => any>();
    const api: any = {
      pluginConfig: {},
      logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
      registerService: vi.fn(),
      registerTool: vi.fn(),
      on: (name: string, handler: (...args: any[]) => any) => hooks.set(name, handler),
    };
    (plugin as any).register(api);
    const handler = hooks.get("before_prompt_build")!;
    const out = await handler({ prompt: "hi", messages: [] }, { sessionKey: "hook-session" });
    expect(out).toBeDefined();
    expect(typeof out.prependSystemContext).toBe("string");
    expect(out.prependSystemContext).toContain("meta-d'");
    expect(out.prependSystemContext).toContain("Temporal awareness: afternoon");
  });
});
