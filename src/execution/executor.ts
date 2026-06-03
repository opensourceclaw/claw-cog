/** claw-cog execution executor */
import { BaseHandler } from "./handlers/base";
export class CogExecutor {
  private handlers = new Map<string, BaseHandler>();
  register(name: string, handler: BaseHandler): void { this.handlers.set(name, handler); }
  async execute(action: string, input: unknown, sessionId: string): Promise<{ success: boolean; output?: unknown; error?: string }> {
    const handler = this.handlers.get(action) ?? this.handlers.get("memory");
    if (!handler) return { success: false, error: `No handler for: ${action}` };
    return handler.execute({ sessionId, action, input, metadata: {} });
  }
}
