// claw-cog v5.2.0 — Execution executor

export interface ActionContext {
  actionId: string;
  actionType: string;
  params: Record<string, unknown>;
  sessionId?: string;
}

export interface ActionResult {
  success: boolean;
  output?: unknown;
  error?: string;
  actionId: string;
  durationMs: number;
  metadata: Record<string, unknown>;
}

export type ActionHandler = (ctx: ActionContext) => ActionResult;
export type RollbackHandler = () => void;

export class ActionExecutor {
  private handlers = new Map<string, ActionHandler>();
  private history: { ctx: ActionContext; result: ActionResult }[] = [];
  private lastCtx: ActionContext | null = null;
  private onRollback?: RollbackHandler;

  /**
   * Register a handler for an action type.
   * Accepts a simple function that receives context and returns ActionResult.
   */
  register(name: string, handler: ActionHandler): void;
  register(name: string, handler: ActionHandler, rollback?: RollbackHandler): void;
  register(name: string, handler: ActionHandler, rollback?: RollbackHandler): void {
    this.handlers.set(name, handler);
    if (rollback) {
      this.onRollback = rollback;
    }
  }

  /**
   * Execute an action by name with optional input/params.
   * Returns ActionResult with success, output, error, etc.
   */
  execute(
    action: string,
    params: Record<string, unknown> = {}
  ): ActionResult {
    const actionId = crypto.randomUUID();
    const handler = this.handlers.get(action) ?? this.handlers.get("memory");

    if (!handler) {
      const result: ActionResult = {
        success: false,
        error: `Unknown action type: ${action}`,
        actionId,
        durationMs: 0,
        metadata: {},
      };
      this.lastCtx = { actionId, actionType: action, params: {} };
      this.history.push({ ctx: this.lastCtx, result });
      return result;
    }

    const ctx: ActionContext = {
      actionId,
      actionType: action,
      params,
      sessionId: "default",
    };

    try {
      const startTime = Date.now();
      const result = handler(ctx);
      result.durationMs = Date.now() - startTime;
      result.actionId = actionId;

      this.lastCtx = ctx;
      this.history.push({ ctx, result });
      return result;
    } catch (err) {
      const result: ActionResult = {
        success: false,
        error: err instanceof Error ? err.message : String(err),
        actionId,
        durationMs: 0,
        metadata: {},
      };
      this.lastCtx = ctx;
      this.history.push({ ctx, result });
      return result;
    }
  }

  /**
   * Rollback the last failed action by calling the registered rollback handler.
   * Returns true if rollback was performed, false if no failed action or no handler.
   */
  rollback(): boolean {
    // Check if there's a failed action to rollback
    if (!this.lastCtx) {
      return false;
    }

    const lastEntry = this.history[this.history.length - 1];
    if (!lastEntry || lastEntry.result.success) {
      return false;
    }

    // Call rollback handler if registered
    if (this.onRollback) {
      this.onRollback();
      return true;
    }

    return false;
  }

  /**
   * Get history of all executed actions.
   * Returns a read-only copy to prevent external mutation.
   */
  getHistory(): readonly { ctx: ActionContext; result: ActionResult }[] {
    // Return a shallow copy to prevent mutation
    return [...this.history];
  }

  /**
   * Get list of all registered action types.
   */
  getRegisteredTypes(): string[] {
    return Array.from(this.handlers.keys());
  }
}

export { ActionExecutor as CogExecutor };