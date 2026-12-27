// Copyright 2026 Peter Cheng — Licensed Apache-2.0

/**
 * Tests for the cog tool surface, including the new `cog_calibrate` entry
 * point (PR #7 review: B3 — external correctness must be the only source of
 * meta-d' samples).
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { __resetForTests, registerTools, toToolResult } from "../openclaw_plugin/src/index";

interface RegisteredTool {
  name: string;
  execute(callId: string, params: Record<string, unknown>): Promise<unknown>;
}

function payloadOf(result: unknown): any {
  const envelope = result as { content: Array<{ type: string; text: string }> };
  expect(Array.isArray(envelope.content)).toBe(true);
  return JSON.parse(envelope.content[0].text);
}

describe("claw-cog tool surface", () => {
  let tools: Map<string, RegisteredTool>;

  beforeEach(() => {
    __resetForTests();
    tools = new Map();
    registerTools({
      registerTool(tool: RegisteredTool) {
        tools.set(tool.name, tool);
      },
    } as never);
  });

  it("registers the four cognition tools", () => {
    expect([...tools.keys()].sort()).toEqual([
      "cog_analyze",
      "cog_calibrate",
      "cog_evaluate",
      "cog_status",
    ]);
  });

  it("cog_status reports the three sample fields", async () => {
    const status = payloadOf(await tools.get("cog_status")!.execute("id", {}));
    expect(status).toHaveProperty("sampleSize");
    expect(status).toHaveProperty("windowSize");
    expect(status).toHaveProperty("selfAssessCount");
    expect(status.sampleSize).toBe(0);
  });

  it("cog_calibrate records a meta-d' sample", async () => {
    const result = payloadOf(
      await tools.get("cog_calibrate")!.execute("id", { confidence: 0.85, wasCorrect: true }),
    );
    expect(result.recorded).toBe(true);
    expect(result.sampleSize).toBe(1);
    expect(result.windowSize).toBe(1);
    expect(result.selfAssessCount).toBe(0);
  });

  it("cog_calibrate accumulates samples with mixed correctness", async () => {
    const calibrate = tools.get("cog_calibrate")!;
    await calibrate.execute("a", { confidence: 0.9, wasCorrect: true });
    await calibrate.execute("b", { confidence: 0.3, wasCorrect: false });
    await calibrate.execute("c", { confidence: 0.8, wasCorrect: true });
    const status = payloadOf(await tools.get("cog_status")!.execute("id", {}));
    expect(status.sampleSize).toBe(3);
    expect(status.windowSize).toBe(3);
  });

  it("cog_calibrate rejects an out-of-range confidence without recording", async () => {
    const calibrate = tools.get("cog_calibrate")!;
    const bad = payloadOf(await calibrate.execute("a", { confidence: 1.5, wasCorrect: true }));
    expect(bad.error).toBeTruthy();
    const status = payloadOf(await tools.get("cog_status")!.execute("id", {}));
    expect(status.sampleSize).toBe(0);
  });

  // B2 (round 2): a non-boolean or missing wasCorrect must not be recorded.
  it.each([
    ["string", "yes"],
    ["number", 1],
    ["null", null],
    ["undefined", undefined],
  ])("cog_calibrate rejects wasCorrect given as %s", async (_label, value) => {
    const calibrate = tools.get("cog_calibrate")!;
    const result = payloadOf(
      await calibrate.execute("id", { confidence: 0.7, wasCorrect: value as never }),
    );
    expect(result.error).toBeTruthy();
    expect(result.recorded).toBeUndefined();
    const status = payloadOf(await tools.get("cog_status")!.execute("id", {}));
    expect(status.sampleSize).toBe(0);
    expect(status.windowSize).toBe(0);
  });

  it("cog_calibrate rejects a missing wasCorrect field entirely", async () => {
    const calibrate = tools.get("cog_calibrate")!;
    const result = payloadOf(await calibrate.execute("id", { confidence: 0.7 }));
    expect(result.error).toBeTruthy();
    const status = payloadOf(await tools.get("cog_status")!.execute("id", {}));
    expect(status.sampleSize).toBe(0);
  });

  it("cog_calibrate accepts both boolean values", async () => {
    const calibrate = tools.get("cog_calibrate")!;
    const t = payloadOf(await calibrate.execute("a", { confidence: 0.9, wasCorrect: true }));
    const f = payloadOf(await calibrate.execute("b", { confidence: 0.3, wasCorrect: false }));
    expect(t.recorded).toBe(true);
    expect(f.recorded).toBe(true);
    expect(f.sampleSize).toBe(2);
  });

  it("cog_evaluate does not create meta-d' samples", async () => {
    const evaluate = tools.get("cog_evaluate")!;
    await evaluate.execute("id", { output: "a long enough output string here" });
    const status = payloadOf(await tools.get("cog_status")!.execute("id", {}));
    expect(status.sampleSize).toBe(0);
    expect(status.selfAssessCount).toBe(1);
  });

  it("cog_analyze does not create meta-d' samples", async () => {
    const analyze = tools.get("cog_analyze")!;
    await analyze.execute("id", { input: "pick a strategy" });
    const status = payloadOf(await tools.get("cog_status")!.execute("id", {}));
    expect(status.sampleSize).toBe(0);
    expect(status.selfAssessCount).toBe(1);
  });

  it("wraps every result in the MCP content envelope", async () => {
    const result = await tools.get("cog_status")!.execute("id", {});
    const envelope = result as { content: Array<{ type: string; text: string }> };
    expect(envelope.content[0].type).toBe("text");
    expect(() => JSON.parse(envelope.content[0].text)).not.toThrow();
  });

  it("toToolResult serialises undefined payloads", () => {
    expect(payloadOf(toToolResult(undefined))).toEqual({});
  });
});

describe("plugin manifest matches registered tools", () => {
  beforeEach(() => __resetForTests());

  // B1 (round 2): the manifest's contracts.tools silently lagged the real
  // registration when cog_calibrate was added. Keep them in lockstep.
  it("openclaw.plugin.json contracts.tools equals the registered tool set", () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(__dirname, "..", "openclaw.plugin.json"), "utf8"),
    ) as { contracts?: { tools?: string[] } };

    const registered = new Set<string>();
    registerTools({
      registerTool(tool: RegisteredTool) {
        registered.add(tool.name);
      },
    } as never);

    expect(manifest.contracts?.tools).toBeDefined();
    expect([...manifest.contracts!.tools!].sort()).toEqual([...registered].sort());
  });
});
