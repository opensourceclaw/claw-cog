// claw-cog v5.2.0 — Default execution handlers
import type { ClawMemBridge } from "../types";
import type { C0Layer } from "../layers/c0";
import type { C1Layer } from "../layers/c1";
import type { C2Layer } from "../layers/c2";

export interface HandlerDeps {
  memBridge?: ClawMemBridge; c0?: C0Layer; c1?: C1Layer; c2?: C2Layer;
}

export function createMemoryQueryHandler(deps: HandlerDeps) {
  return (ctx: { actionId: string; params: Record<string, unknown> }) => {
    const query = (ctx.params.query as string) ?? "";
    const results = deps.memBridge?.search(query, 5) ?? [];
    return {
      actionId: ctx.actionId, success: true, output: results,
      durationMs: 0, metadata: { count: results.length },
    };
  };
}

export function createConsciousnessTriggerHandler(deps: HandlerDeps) {
  return (ctx: { actionId: string; params: Record<string, unknown> }) => {
    const input = (ctx.params.input as string) ?? "";
    const c0Result = deps.c0?.process(input);
    const memory = deps.memBridge?.search(input, 5) ?? [];
    const c1Result = deps.c1?.process(c0Result ?? ({} as any), memory);
    return {
      actionId: ctx.actionId, success: true,
      output: { c0: c0Result, c1: c1Result },
      durationMs: 0, metadata: { layers: ["c0", "c1"] },
    };
  };
}

export function createMetacognitiveReflectHandler(deps: HandlerDeps) {
  return (ctx: { actionId: string; params: Record<string, unknown> }) => {
    const c1Result = ctx.params.c1Result ?? {};
    const c2Result = deps.c2?.process(c1Result as any, undefined);
    return {
      actionId: ctx.actionId, success: true,
      output: c2Result, durationMs: 0,
      metadata: { layer: "c2" },
    };
  };
}
