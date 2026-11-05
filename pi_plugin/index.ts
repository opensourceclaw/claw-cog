/**
 * claw-cog v6.5.0 — pi agent Runtime Plugin Entry
 *
 * Wraps the 3 cognition tools as pi agent AgentTool definitions.
 * Executes via the CogBridge string-in/string-out bridge (src/bridge.ts).
 */

import type { AgentTool, AgentToolResult } from "@earendil-works/pi-agent-core";
import { Type } from "@sinclair/typebox";
import { CogBridge } from "../src/bridge";
import { CognitionCapabilityAdapter } from "../src/capabilities/CognitionCapabilityAdapter";

// ── Bridge setup ─────────────────────────────────────────────────────────

const bridge = new CogBridge();
const capability = new CognitionCapabilityAdapter();

bridge.register("cog_analyze", async (params) => {
  return capability.decide(String(params.input));
});
bridge.register("cog_evaluate", async (params) => {
  return capability.assess(params.output);
});
bridge.register("cog_status", async () => {
  return capability.getMetaD();
});

async function run(method: string, params: unknown, toolCallId: string): Promise<AgentToolResult<any>> {
  const req = JSON.stringify({ method, params });
  const res = await bridge.handle(req);
  const parsed = JSON.parse(res);
  const text = parsed.error ? JSON.stringify(parsed.error) : JSON.stringify(parsed.result ?? {});
  return { content: [{ type: "text", text }], details: {} };
}

// ── Tool definitions ─────────────────────────────────────────────────────

export const cogTools: AgentTool[] = [
  {
    name: "cog_analyze",
    label: "Cog Analyze",
    description: "Analyze a decision input through the cognition layer",
    parameters: Type.Object({
      input: Type.String({ description: "Decision input text" }),
    }),
    execute: async (id, params) => run("cog_analyze", params, id),
  },
  {
    name: "cog_evaluate",
    label: "Cog Evaluate",
    description: "Evaluate output quality (A/B assessment)",
    parameters: Type.Object({
      output: Type.Optional(Type.Unknown({ description: "Output to assess" })),
    }),
    execute: async (id, params) => run("cog_evaluate", params, id),
  },
  {
    name: "cog_status",
    label: "Cog Status",
    description: "Get current cognitive state (meta-d report)",
    parameters: Type.Object({}),
    execute: async (id, params) => run("cog_status", params, id),
  },
];

export default cogTools;