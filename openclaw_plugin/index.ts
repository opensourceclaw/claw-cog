/**
 * claw-cog v6.4.0 — OpenClaw Plugin Entry Point
 *
 * Standardized OpenClaw Plugin interface for the Cognition Module.
 * Wraps CognitionCapabilityAdapter for analyze/evaluate/status operations.
 */

import { CognitionCapabilityAdapter } from "../src/capabilities/CognitionCapabilityAdapter.js";
import type {
  ICognitionCapability,
  DecisionResult,
  AssessmentResult,
} from "../src/capabilities/ICognitionCapability.js";

// ── Plugin Interface Types ──────────────────────────────────────────────

export interface OpenClawTool {
  name: string;
  description: string;
  parameters: { type: string; properties: Record<string, unknown>; required?: string[] };
  execute(callId: string, params: Record<string, unknown>): Promise<unknown>;
}

export interface OpenClawPluginApi {
  registerTool(factory: (ctx: unknown) => OpenClawTool, opts?: { names: string[] }): void;
}

// ── CognitionPlugin Implementation ──────────────────────────────────────

export class CognitionPlugin {
  readonly id = "claw-cog";
  readonly version = "6.6.0";
  readonly kind = "cognition";

  private capability: ICognitionCapability;
  private initialized = false;

  constructor() {
    this.capability = new CognitionCapabilityAdapter();
  }

  async initialize(): Promise<void> {
    this.initialized = true;
  }

  async shutdown(): Promise<void> {
    this.initialized = false;
  }

  register(api: OpenClawPluginApi): void {
    api.registerTool(
      () => ({
        name: "cog_analyze",
        description: "Analyze a decision input through the cognition layer",
        parameters: {
          type: "object",
          properties: { input: { type: "string", description: "Decision input text" } },
          required: ["input"],
        },
        execute: async (_callId: string, params: Record<string, unknown>): Promise<DecisionResult> => {
          if (!this.initialized) return { error: "CognitionPlugin not initialized" } as unknown as DecisionResult;
          return this.capability.decide(String(params.input));
        },
      }),
      { names: ["cog_analyze"] },
    );

    api.registerTool(
      () => ({
        name: "cog_evaluate",
        description: "Evaluate output quality (A/B assessment)",
        parameters: {
          type: "object",
          properties: { output: { description: "Output to assess" } },
          required: ["output"],
        },
        execute: async (_callId: string, params: Record<string, unknown>): Promise<AssessmentResult> => {
          if (!this.initialized) return { error: "CognitionPlugin not initialized" } as unknown as AssessmentResult;
          return this.capability.assess(params.output);
        },
      }),
      { names: ["cog_evaluate"] },
    );

    api.registerTool(
      () => ({
        name: "cog_status",
        description: "Get current cognitive state (meta-d report)",
        parameters: { type: "object", properties: {} },
        execute: async (_callId: string): Promise<unknown> => {
          if (!this.initialized) return { error: "CognitionPlugin not initialized" };
          return this.capability.getMetaD();
        },
      }),
      { names: ["cog_status"] },
    );
  }
}

export default CognitionPlugin;
