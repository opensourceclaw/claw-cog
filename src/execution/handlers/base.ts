/** claw-cog Execution Handler Base — TS migration */
export interface HandlerContext {
  sessionId: string;
  action: string;
  input: unknown;
  metadata: Record<string, unknown>;
}

export interface HandlerResult {
  success: boolean;
  output?: unknown;
  error?: string;
  nextAction?: string;
}

export abstract class BaseHandler {
  abstract readonly name: string;

  /** Execute the handler */
  abstract execute(ctx: HandlerContext): Promise<HandlerResult>;

  /** Validate input before execution */
  validate(_ctx: HandlerContext): boolean { return true; }

  /** Post-execution cleanup */
  cleanup(_ctx: HandlerContext): void { /* noop */ }
}

/** Simple passthrough handler for testing */
export class PassthroughHandler extends BaseHandler {
  readonly name = "passthrough";

  async execute(ctx: HandlerContext): Promise<HandlerResult> {
    return { success: true, output: ctx.input };
  }
}

/** Error simulation handler */
export class ErrorHandler extends BaseHandler {
  readonly name = "error";
  private message: string;

  constructor(message = "Simulated error") {
    super();
    this.message = message;
  }

  async execute(_ctx: HandlerContext): Promise<HandlerResult> {
    return { success: false, error: this.message };
  }
}
