/**
 * claw-cog v6.0.0 — Cognition Capability Adapter
 */
import { ConsciousAgent } from "../core/agent";
import type { ICognitionCapability, DecisionResult, AssessmentResult, MetaDReport } from "./ICognitionCapability";

export class CognitionCapabilityAdapter implements ICognitionCapability {
  private agent = new ConsciousAgent();
  private calibrationCount = 0;

  async calibrate(confidence: number, wasCorrect: boolean): Promise<void> {
    // Track calibration for meta-d' computation
    this.agent.recordFeedback(confidence, wasCorrect);
    this.calibrationCount++;
  }

  async decide(input: string): Promise<DecisionResult> {
    const result = this.agent.process(input);
    return {
      decision: input,
      confidence: result.c2?.metacognitiveConfidence ?? 0.5,
      reasoning: `Processed via ConsciousAgent`,
    };
  }

  async assess(output: unknown): Promise<AssessmentResult> {
    const str = String(output);
    const score = str.length > 10 ? 0.8 : 0.5;
    return {
      quality: score > 0.7 ? "high" : "medium",
      score,
      suggestions: score < 0.7 ? ["Provide more detailed output"] : [],
    };
  }

  async getMetaD(): Promise<MetaDReport> {
    const metrics = this.agent.getMetaDReport();
    return {
      metaDPrime: metrics.metaDPrime,
      sampleSize: this.calibrationCount,
      confidence: metrics.calibrationScore ?? 0,
      warning: undefined,
    };
  }
}
