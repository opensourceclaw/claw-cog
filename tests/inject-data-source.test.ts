import { describe, it, expect, beforeEach, vi } from "vitest";
import { CognitionCapabilityAdapter } from "../src/capabilities/CognitionCapabilityAdapter";
import { TsBridge } from "../openclaw_plugin/src/bridge";
import plugin, { __resetForTests } from "../openclaw_plugin/src/index";

function mockApi() {
  const hooks = new Map<string, (...args: any[]) => any>();
  const tools = new Map<string, any>();
  const api: any = {
    pluginConfig: {},
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
    registerService: vi.fn(),
    on: (name: string, handler: (...args: any[]) => any) => hooks.set(name, handler),
    registerTool: (tool: any) => tools.set(tool.name, tool),
  };
  return { api, hooks, tools };
}

beforeEach(() => {
  __resetForTests();
});

describe("claw-cog single ConsciousAgent data source", () => {
  it("bridge sharing the adapter agent sees calibration written via adapter.calibrate()", async () => {
    const adapter = new CognitionCapabilityAdapter();
    const bridge = new TsBridge({}, adapter.getAgent());

    expect(await bridge.injectConsciousness()).toEqual({ injected: false, context: null });

    await adapter.calibrate(0.9, true);
    await adapter.calibrate(0.2, false);
    const status = await adapter.getMetaD();
    const injected = await bridge.injectConsciousness();
    expect(injected.injected).toBe(true);
    expect(injected.context).toContain("meta-d'");
    expect(injected.context).toContain(`meta-d': ${status.metaDPrime.toFixed(3)} (samples: 2, window: 2)`);
    // One history, not two: calibration count and history length agree.
    expect(status.sampleSize).toBe(2);
    expect(status.windowSize).toBe(2);
    expect(await bridge.injectConsciousness()).toEqual(injected);
  });

  it("uncalibrated shared agent stays silent (reverse)", async () => {
    const adapter = new CognitionCapabilityAdapter();
    const bridge = new TsBridge({}, adapter.getAgent());
    expect(await bridge.injectConsciousness()).toEqual({ injected: false, context: null });
  });

  it("plugin linkage: cog_calibrate → cog_status → before_prompt_build injects the same meta-d' value", async () => {
    const { api, hooks, tools } = mockApi();
    (plugin as any).register(api);

    const calibrate = tools.get("cog_calibrate")!;
    await calibrate.execute("c1", { confidence: 0.9, wasCorrect: true });
    await calibrate.execute("c2", { confidence: 0.8, wasCorrect: true });
    await calibrate.execute("c3", { confidence: 0.2, wasCorrect: false });
    await calibrate.execute("c4", { confidence: 0.3, wasCorrect: false });

    const statusEnvelope = await tools.get("cog_status")!.execute("s1", {});
    const status = JSON.parse(statusEnvelope.content[0].text);
    expect(status.sampleSize).toBe(4);

    const handler = hooks.get("before_prompt_build")!;
    const out = await handler({ prompt: "hi", messages: [] }, { sessionKey: "cross-session" });
    expect(out).toBeDefined();
    expect(typeof out.prependSystemContext).toBe("string");
    expect(out.prependSystemContext).toContain("meta-d'");
    expect(out.prependSystemContext).toContain(`meta-d': ${status.metaDPrime.toFixed(3)} (samples: 4, window: 4)`);

    // Same session is deduped by the existing hook.
    expect(await handler({ prompt: "again", messages: [] }, { sessionKey: "cross-session" })).toBeUndefined();
  });

  it("plugin linkage reverse: uncalibrated plugin hook returns no injection", async () => {
    const { api, hooks } = mockApi();
    (plugin as any).register(api);
    const handler = hooks.get("before_prompt_build")!;
    expect(await handler({ prompt: "hi", messages: [] }, { sessionKey: "fresh-session" })).toBeUndefined();
  });
});
