/** claw-cog v6.1.0 — IInferenceCapability Interface */

export interface InferOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface InferResult {
  output: string;
  model: string;
  tokensUsed: number;
  confidence: number;
  latencyMs: number;
}

export interface InferenceStatus {
  ready: boolean;
  model: string;
  uptime: number;
  requestCount: number;
}

export interface IInferenceCapability {
  readonly name: "inference";
  readonly version: string;

  infer(input: string, options?: InferOptions): Promise<InferResult>;
  batchInfer(inputs: string[], options?: InferOptions): Promise<InferResult[]>;
  getStatus(): Promise<InferenceStatus>;
  dispose(): Promise<void>;
}
