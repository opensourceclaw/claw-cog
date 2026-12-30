import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import plugin from "../openclaw_plugin/src/index";
import { TsBridge } from "../openclaw_plugin/src/bridge";

function collectApi() {
  const hooks = new Map<string, (...args: any[]) => any>();
  const api: any = {
    pluginConfig: {},
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
    registerService: vi.fn(),
    registerTool: vi.fn(),
    on: (name: string, handler: (...args: any[]) => any) => {
      hooks.set(name, handler);
    },
  };
  return { api, hooks };
}

describe("claw-cog plugin hooks", () => {
  afterEach(() => vi.restoreAllMocks());

  it("registers before_prompt_build (not the unsupported before_agent_start)", () => {
    const { api, hooks } = collectApi();
    (plugin as any).register(api);
    expect(hooks.has("before_prompt_build")).toBe(true);
    expect(hooks.has("before_agent_start")).toBe(false);
    expect(hooks.has("agent_end")).toBe(true);
  });

  it("returns prependSystemContext once per session and dedupes by sessionKey/sessionId", async () => {
    const injectSpy = vi
      .spyOn(TsBridge.prototype, "injectConsciousness")
      .mockResolvedValue({ injected: true, context: "consciousness context" });
    const { api, hooks } = collectApi();
    (plugin as any).register(api);
    const handler = hooks.get("before_prompt_build")!;
    const event = { prompt: "hi", messages: [] };

    const first = await handler(event, { sessionKey: "agent:main:main" });
    expect(first).toEqual({ prependSystemContext: "consciousness context" });

    const second = await handler(event, { sessionKey: "agent:main:main" });
    expect(second).toBeUndefined();
    expect(injectSpy).toHaveBeenCalledTimes(1);

    const otherSession = await handler(event, { sessionId: "session-2" });
    expect(otherSession).toEqual({ prependSystemContext: "consciousness context" });
    expect(injectSpy).toHaveBeenCalledTimes(2);
  });

  it("returns no injection when inject.context is null (bridge stub)", async () => {
    vi.spyOn(TsBridge.prototype, "injectConsciousness").mockResolvedValue({
      injected: true,
      context: null,
    } as any);
    const { api, hooks } = collectApi();
    (plugin as any).register(api);
    const handler = hooks.get("before_prompt_build")!;
    expect(await handler({ prompt: "hi", messages: [] }, { sessionKey: "s" })).toBeUndefined();
  });
});
