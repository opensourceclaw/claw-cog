/** claw-cog Execution Context — TS migration */
export interface ExecutionContext {
  sessionId: string;
  agentId: string;
  startTime: string;
  state: Record<string, unknown>;
  environment: Record<string, string>;
}

export class ExecutionContextManager {
  private contexts = new Map<string, ExecutionContext>();

  /** Create a new execution context */
  create(sessionId: string, agentId: string, env: Record<string, string> = {}): ExecutionContext {
    const ctx: ExecutionContext = {
      sessionId, agentId,
      startTime: new Date().toISOString(),
      state: {},
      environment: env,
    };
    this.contexts.set(sessionId, ctx);
    return ctx;
  }

  /** Get context by session */
  get(sessionId: string): ExecutionContext | undefined {
    return this.contexts.get(sessionId);
  }

  /** Update context state */
  update(sessionId: string, key: string, value: unknown): void {
    const ctx = this.contexts.get(sessionId);
    if (ctx) ctx.state[key] = value;
  }

  /** Remove completed context */
  complete(sessionId: string): void {
    this.contexts.delete(sessionId);
  }

  get activeCount(): number { return this.contexts.size; }
}
