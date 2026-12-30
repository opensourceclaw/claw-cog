/**
 * claw-cog OpenClaw Plugin (modern definePluginEntry interface)
 * GNWT-based consciousness layer with meta-d' monitoring and temporal awareness.
 */

import { Type } from "@sinclair/typebox";
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { TsBridge, type ClawCogConfig } from "./bridge";
import { CognitionCapabilityAdapter } from "../../dist/capabilities/CognitionCapabilityAdapter.js";

/**
 * OpenClaw 2026.11.5 validates every plugin tool result as MCP content blocks:
 * `result.content` MUST be an array. `definePluginEntry` does not wrap raw
 * values, so an execute() that returns a bare object is dropped by the
 * marshaller and the session sees `content: undefined`. Every execute() path
 * must return this envelope (same contract as claw-mem's `toToolResult()`).
 */
export function toToolResult(payload: unknown): {
  content: Array<{ type: "text"; text: string }>;
} {
  return {
    content: [{ type: "text", text: JSON.stringify(payload ?? {}) }],
  };
}

// Lazy shared capability instance, used by the tool executors.
let capability: CognitionCapabilityAdapter | null = null;
function getCapability(): CognitionCapabilityAdapter {
  if (!capability) capability = new CognitionCapabilityAdapter();
  return capability;
}

/**
 * Test-only: reset the shared capability singleton so each test starts clean.
 */
export function __resetForTests(): void {
  capability = null;
}

/**
 * Registers the cognition tools on the given plugin API.
 * Extracted so tests can drive registration with a mock API.
 */
export function registerTools(api: { registerTool(tool: Record<string, unknown>): void }): void {
  api.registerTool({
    name: "cog_analyze",
    description: "Analyze a decision input through the cognition layer",
    parameters: Type.Object({
      input: Type.String({ description: "Decision input text" }),
    }),
    async execute(_id: string, params: { input: string }) {
      return toToolResult(await getCapability().decide(params.input));
    },
  });

  api.registerTool({
    name: "cog_evaluate",
    description: "Evaluate output quality (A/B assessment)",
    parameters: Type.Object({
      output: Type.String({ description: "Output to assess" }),
    }),
    async execute(_id: string, params: { output: string }) {
      return toToolResult(await getCapability().assess(params.output));
    },
  });

  api.registerTool({
    name: "cog_status",
    description: "Get current cognitive state (meta-d report)",
    parameters: Type.Object({}),
    async execute() {
      return toToolResult(await getCapability().getMetaD());
    },
  });

  api.registerTool({
    name: "cog_calibrate",
    description:
      "Record an externally judged calibration sample (confidence + whether the answer was actually correct). " +
      "This is the only entry point that feeds meta-d': decide/assess self-assessments are counted separately " +
      "and never reach it, because using the subject's own verdict as ground truth degenerates meta-d'.",
    parameters: Type.Object({
      confidence: Type.Number({
        description: "Confidence the agent had in the answer, 0..1",
        minimum: 0,
        maximum: 1,
      }),
      wasCorrect: Type.Boolean({
        description: "Whether the answer was actually correct, as judged OUTSIDE the model",
      }),
    }),
    async execute(_id: string, params: { confidence: number; wasCorrect: boolean }) {
      if (!Number.isFinite(params.confidence) || params.confidence < 0 || params.confidence > 1) {
        return toToolResult({
          error: "confidence must be a number in [0, 1]",
          received: params.confidence,
        });
      }
      // A calibration sample is only meaningful when an OUTSIDE party supplied
      // the correctness verdict; anything else (missing, "yes", 1, null) would
      // silently poison the meta-d' correctness axis.
      if (typeof params.wasCorrect !== "boolean") {
        return toToolResult({
          error: "wasCorrect must be a boolean judged outside the model",
          received: params.wasCorrect,
        });
      }
      await getCapability().calibrate(params.confidence, params.wasCorrect);
      return toToolResult({ recorded: true, ...(await getCapability().getMetaD()) });
    },
  });
}

export default definePluginEntry({
  id: "claw-cog",
  name: "ClawCog Consciousness Layer",
  description:
    "GNWT-based consciousness layer for AI agents with meta-d' monitoring and temporal awareness",

  register(api: any) {
    const config: ClawCogConfig = api.pluginConfig || {};

    // ── Bridge Service ────────────────────────────────────────────────────────
    // Share the capability's ConsciousAgent so cog_calibrate (tools) and the
    // injectConsciousness hook (bridge) read one calibration history.
    const bridge = new TsBridge(config, getCapability().getAgent());

    api.registerService({
      id: "claw-cog",
      start: async () => {
        await bridge.connect();
      },
      stop: async () => {
        bridge.disconnect();
      },
    });

    // ── Prompt Build Hook: inject consciousness context once per session ──────
    // before_prompt_build runs on every prompt build, so dedupe by
    // sessionKey (fallback sessionId) to preserve session-start injection.
    const injectedSessions = new Set<string>();
    api.on(
      "before_prompt_build",
      async (
        _event: { prompt: string; messages: unknown[] },
        ctx: { sessionKey?: string; sessionId?: string },
      ) => {
        const sessionKey =
          typeof ctx?.sessionKey === "string" && ctx.sessionKey
            ? ctx.sessionKey
            : typeof ctx?.sessionId === "string" && ctx.sessionId
              ? ctx.sessionId
              : undefined;
        if (sessionKey && injectedSessions.has(sessionKey)) return;
        try {
          const state = await bridge.getConsciousnessStatus();
          const inject = await bridge.injectConsciousness();
          const report = await bridge.getMetaDReport();

          if (inject.injected && inject.context) {
            if (sessionKey) injectedSessions.add(sessionKey);
            return { prependSystemContext: inject.context };
          }
        } catch (err) {
          api.logger?.warn?.(`[claw-cog] before_prompt_build failed: ${err}`);
        }
        return;
      },
    );

    // ── Post Tool Use Hook: consciousness analysis ────────────────────────────
    api.on("agent_end", async (_event: any, ctx: any) => {
      try {
        const state = await bridge.getConsciousnessStatus();
        const report = await bridge.getMetaDReport();

        if (ctx?.sessionKey) {
          api.logger?.info?.(
            `[claw-cog] Session ${ctx.sessionKey}: meta-d'=${report.metaDPrime?.toFixed(3)}, confidence=${state.confidenceThreshold?.toFixed(2)}`
          );
        }
      } catch (err) {
        api.logger?.warn?.(`[claw-cog] agent_end failed: ${err}`);
      }
    });

    // ── Tools ──────────────────────────────────────────────────────────────────
    registerTools(api);
  },
});
