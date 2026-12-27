/**
 * claw-cog — openclaw tool registration tests (v1-TOOLS, modern registerTools interface)
 */
import { describe, it, expect, beforeEach } from "vitest";
import { registerTools, __resetForTests } from "../openclaw_plugin/src/index";

interface RegisteredTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute(callId: string, params: Record<string, unknown>): Promise<unknown>;
}

/** Unwrap the MCP content envelope the host requires from every tool result. */
function payloadOf(result: unknown): any {
  const envelope = result as { content?: Array<{ type?: string; text?: string }> };
  expect(Array.isArray(envelope.content), "result.content must be an array").toBe(true);
  expect(envelope.content![0]?.type).toBe("text");
  expect(typeof envelope.content![0]?.text).toBe("string");
  return JSON.parse(envelope.content![0]!.text!);
}

function collectApi(): { api: { registerTool(tool: RegisteredTool): void }; tools: Map<string, RegisteredTool> } {
  const tools = new Map<string, RegisteredTool>();
  const api = {
    registerTool(tool: RegisteredTool) {
      tools.set(tool.name, tool);
    },
  };
  return { api, tools };
}

describe("claw-cog tool registration", () => {
  let tools: Map<string, RegisteredTool>;

  beforeEach(() => {
    __resetForTests();
    const collected = collectApi();
    registerTools(collected.api);
    tools = collected.tools;
  });

  it("registers the four public tools", () => {
    // v7.1.0 adds cog_calibrate — the only entry point that feeds meta-d'.
    expect([...tools.keys()].sort()).toEqual([
      "cog_analyze",
      "cog_calibrate",
      "cog_evaluate",
      "cog_status",
    ]);
  });

  it("cog_analyze returns a decision via execute", async () => {
    const tool = tools.get("cog_analyze")!;
    expect(tool.parameters).toHaveProperty("properties.input");
    const result = payloadOf(await tool.execute("id-1", { input: "Should I proceed?" }));
    expect(result).toHaveProperty("decision");
    expect(result).toHaveProperty("confidence");
  });

  it("cog_evaluate assesses output quality", async () => {
    const tool = tools.get("cog_evaluate")!;
    const result = payloadOf(await tool.execute("id-2", { output: "A detailed and thorough response" }));
    expect(result).toHaveProperty("quality");
    expect(result).toHaveProperty("score");
  });

  it("cog_status returns meta-d report", async () => {
    const tool = tools.get("cog_status")!;
    const result = payloadOf(await tool.execute("id-3", {}));
    expect(result).toHaveProperty("metaDPrime");
    expect(result).toHaveProperty("sampleSize");
  });

  it("every execute returns MCP content blocks (host marshalling contract)", async () => {
    // Regression guard for the 2026-11-29 incident: a bare object makes the
    // 2026.11.5 host drop the result and the session sees content: undefined.
    const calls: Array<[string, Record<string, unknown>]> = [
      ["cog_analyze", { input: "contract check" }],
      ["cog_evaluate", { output: "contract check output" }],
      ["cog_status", {}],
      ["cog_calibrate", { confidence: 0.7, wasCorrect: true }],
    ];
    for (const [name, params] of calls) {
      const tool = tools.get(name)!;
      const envelope = (await tool.execute("shape", params)) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      expect(Array.isArray(envelope.content), `${name}.content`).toBe(true);
      expect(envelope.content).toHaveLength(1);
      expect(envelope.content![0].type).toBe("text");
      expect(() => JSON.parse(envelope.content![0].text!)).not.toThrow();
    }
  });
});

describe("claw-cog tool registration guards", () => {
  it("__resetForTests isolates capability state between registrations", () => {
    __resetForTests();
    const { api, tools } = collectApi();
    registerTools(api);
    expect(tools.size).toBe(4);
    __resetForTests();
    expect(registerTools(collectApi().api)).toBeUndefined();
  });
});
