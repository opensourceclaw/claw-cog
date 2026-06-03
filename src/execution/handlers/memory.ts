/** claw-cog execution handlers memory */
import { BaseHandler, type HandlerContext, type HandlerResult } from "./base";
export class MemoryHandler extends BaseHandler {
  readonly name = "memory";
  async execute(ctx: HandlerContext): Promise<HandlerResult> { return { success: true, output: `Stored: ${JSON.stringify(ctx.input).slice(0, 100)}` }; }
}
export class LearningHandler extends BaseHandler {
  readonly name = "learning";
  async execute(ctx: HandlerContext): Promise<HandlerResult> { return { success: true, output: `Learned from action: ${ctx.action}` }; }
}
export class ExternalHandler extends BaseHandler {
  readonly name = "external";
  async execute(ctx: HandlerContext): Promise<HandlerResult> { return { success: true, output: `External call: ${ctx.action}` }; }
}
