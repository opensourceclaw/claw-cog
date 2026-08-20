/**
 * claw-cog — openclaw tool registration tests (v1-TOOLS)
 */
import { describe, it, expect, beforeEach } from "vitest";
import { CognitionPlugin, type OpenClawPluginApi, type OpenClawTool } from "../openclaw_plugin/index";

function collectApi(): { api: OpenClawPluginApi; tools: Map<string, OpenClawTool> } {
  const tools = new Map<string, OpenClawTool>();
  const api: OpenClawPluginApi = {
    registerTool(factory, opts) {
      const tool = factory(null);
      tools.set(tool.name, tool);
      if (opts?.names) expect(opts.names).toContain(tool.name);
    },
  };
  return { api, tools };
}

describe("CognitionPlugin tool registration", () => {
  let plugin: CognitionPlugin;
  let tools: Map<string, OpenClawTool>;

  beforeEach(async () => {
    plugin = new CognitionPlugin();
    const collected = collectApi();
    plugin.register(collected.api);
    tools = collected.tools;
    await plugin.initialize();
  });

  it("registers exactly 3 tools", () => {
    expect([...tools.keys()].sort()).toEqual([
      "cog_analyze",
      "cog_evaluate",
      "cog_status",
    ]);
  });

  it("cog_analyze returns a decision via execute", async () => {
    const tool = tools.get("cog_analyze")!;
    expect(tool.parameters.required).toContain("input");
    const result = await tool.execute("id-1", { input: "Should I proceed?" });
    expect(result).toHaveProperty("decision");
    expect(result).toHaveProperty("confidence");
  });

  it("cog_evaluate assesses output quality", async () => {
    const tool = tools.get("cog_evaluate")!;
    const result = await tool.execute("id-2", { output: "A detailed and thorough response" });
    expect(result).toHaveProperty("quality");
    expect(result).toHaveProperty("score");
  });

  it("cog_status returns meta-d report", async () => {
    const tool = tools.get("cog_status")!;
    const result = await tool.execute("id-3", {});
    expect(result).toHaveProperty("metaDPrime");
    expect(result).toHaveProperty("sampleSize");
  });
});

describe("CognitionPlugin tool registration guards", () => {
  it("execute returns error before initialize", async () => {
    const plugin = new CognitionPlugin();
    const collected = collectApi();
    plugin.register(collected.api);
    const tool = collected.tools.get("cog_status")!;
    const result = await tool.execute("id-1", {});
    expect(result).toEqual({ error: "CognitionPlugin not initialized" });
  });

  it("register can be called before initialize", () => {
    const plugin = new CognitionPlugin();
    const collected = collectApi();
    expect(() => plugin.register(collected.api)).not.toThrow();
  });
});
