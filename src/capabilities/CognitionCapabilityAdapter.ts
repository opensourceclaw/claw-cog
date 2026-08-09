/**
 * claw-cog v6.2.0 — Cognition Capability Adapter
 */
import { ConsciousAgent } from "../core/agent.js";
import { StateSnapshot } from "../visualization/state-snapshot.js";
import type { CognitiveSnapshot } from "../visualization/state-snapshot.js";
import { StateHistory } from "../visualization/state-history.js";
import { StatePublisher } from "../visualization/state-publisher.js";
import type { ICognitionCapability, DecisionResult, AssessmentResult, MetaDReport } from "./ICognitionCapability.js";

export class CognitionCapabilityAdapter implements ICognitionCapability {
  private agent = new ConsciousAgent();
  private calibrationCount = 0;

  // v6.2.0 — Visualization
  private snapshot: StateSnapshot;
  private history: StateHistory;
  private publisher: StatePublisher;

  constructor() {
    this.snapshot = new StateSnapshot(this.agent);
    this.history = new StateHistory();
    this.publisher = new StatePublisher();
  }

  async calibrate(confidence: number, wasCorrect: boolean): Promise<void> {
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

  // v6.2.0
  async getSnapshot(): Promise<CognitiveSnapshot> {
    const snap = this.snapshot.capture();
    this.history.record(snap, "manual");
    this.publisher.publish(snap);
    return snap;
  }
}
