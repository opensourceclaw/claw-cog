/** claw-cog bridge */
export class CogBridge {
  private handlers = new Map<string, (p: Record<string, unknown>) => Promise<unknown>>();

  register(method: string, handler: (p: Record<string, unknown>) => Promise<unknown>): void {
    this.handlers.set(method, handler);
  }

  async handle(request: string): Promise<string> {
    try {
      const parsed = JSON.parse(request);
      const msg = parsed as { method: string; params?: Record<string, unknown> };
      
      if (typeof msg.method !== 'string') {
        return JSON.stringify({ error: 'Invalid request: method must be a string' });
      }
      
      const handler = this.handlers.get(msg.method);
      if (!handler) {
        return JSON.stringify({ error: `Unknown method: ${msg.method}` });
      }

      const params = msg.params ?? {};
      if (typeof params !== 'object' || params === null) {
        return JSON.stringify({ error: 'Invalid request: params must be an object' });
      }

      return JSON.stringify({ result: await handler(params) });
    } catch (e) {
      return JSON.stringify({ error: String(e) });
    }
  }
}
