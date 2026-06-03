// claw-cog v5.2.0 — ActionExecutor
import type { ExecutionContext, ActionResult } from "./types";
export type ActionHandler = (ctx: ExecutionContext) => ActionResult;
export type RollbackHandler = (ctx: ExecutionContext, result: ActionResult) => void;

export class ActionExecutor {
  private handlers: Map<string, ActionHandler> = new Map();
  private rollbacks: Map<string, RollbackHandler> = new Map();
  private history: Array<{ ctx: ExecutionContext; result: ActionResult }> = [];
  private actionCounter = 0;

  register(type: string, handler: ActionHandler, rollback?: RollbackHandler): void {
    this.handlers.set(type, handler);
    if (rollback) this.rollbacks.set(type, rollback);
  }

  execute(type: string, params: Record<string, unknown> = {}): ActionResult {
    const handler = this.handlers.get(type);
    if (!handler) {
      return {
        actionId: `action_${++this.actionCounter}`, success: false,
        error: `Unknown action type: '${type}'`, durationMs: 0,
        metadata: { type, params },
      };
    }
    const ctx: ExecutionContext = {
      actionId: `action_${++this.actionCounter}`, actionType: type,
      params, createdAt: Date.now(), status: "running", trace: [type],
    };
    const start = Date.now();
    try {
      const result = handler(ctx);
      result.durationMs = Date.now() - start;
      ctx.status = result.success ? "completed" : "failed";
      this.history.push({ ctx, result });
      return result;
    } catch (e) {
      const result: ActionResult = {
        actionId: ctx.actionId, success: false,
        error: (e as Error).message, durationMs: Date.now() - start,
        metadata: { type, error: String(e) },
      };
      ctx.status = "failed";
      this.history.push({ ctx, result });
      return result;
    }
  }

  rollback(): boolean {
    const entry = this.history.at(-1);
    if (!entry || entry.result.success) return false;
    const rb = this.rollbacks.get(entry.ctx.actionType);
    if (!rb) return false;
    try { rb(entry.ctx, entry.result); entry.ctx.status = "rolled_back"; return true; }
    catch { return false; }
  }

  getHistory(): ReadonlyArray<{ ctx: ExecutionContext; result: ActionResult }> { return [...this.history]; }
  getRegisteredTypes(): string[] { return [...this.handlers.keys()]; }
}
