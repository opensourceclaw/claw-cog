/** claw-cog v6.1.0 — Inference Capability Adapter */

import { ConsciousAgent } from "../core/agent";
import type { IInferenceCapability, InferOptions, InferResult, InferenceStatus } from "./IInferenceCapability";

export class InferenceCapabilityAdapter implements IInferenceCapability {
  readonly name = "inference" as const;
  readonly version = "6.1.0";

  private agent = new ConsciousAgent();
  private requestCount = 0;
  private startTime = Date.now();
  private disposed = false;

  async infer(input: string, options?: InferOptions): Promise<InferResult> {
    this.checkDisposed();
    const startMs = Date.now();
    const result = this.agent.process(input);
    this.requestCount++;
    return {
      output: result.c2?.reflection ?? JSON.stringify(result),
      model: options?.model ?? "default",
      tokensUsed: 0,
      confidence: result.c2?.metacognitiveConfidence ?? 0.5,
      latencyMs: Date.now() - startMs,
    };
  }

  async batchInfer(inputs: string[], options?: InferOptions): Promise<InferResult[]> {
    return Promise.all(inputs.map((i) => this.infer(i, options)));
  }

  async getStatus(): Promise<InferenceStatus> {
    return {
      ready: !this.disposed,
      model: "default",
      uptime: Date.now() - this.startTime,
      requestCount: this.requestCount,
    };
  }

  async dispose(): Promise<void> {
    this.disposed = true;
  }

  private checkDisposed(): void {
    if (this.disposed) throw new Error("InferenceCapability disposed");
  }
}
