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
  private agent: ConsciousAgent;
  /** Calibration events backed by an EXTERNAL correctness judgement. */
  private calibrationCount = 0;
  /** Self-assessment events (decide/assess). Never fed to meta-d'. */
  private selfAssessmentCount = 0;

  // v6.2.0 — Visualization
  private snapshot: StateSnapshot;
  private history: StateHistory;
  private publisher: StatePublisher;

  constructor(agent?: ConsciousAgent) {
    this.agent = agent ?? new ConsciousAgent();
    this.snapshot = new StateSnapshot(this.agent);
    this.history = new StateHistory();
    this.publisher = new StatePublisher();
  }

  /** Shared ConsciousAgent (single calibration history for tools + hooks). */
  getAgent(): ConsciousAgent {
    return this.agent;
  }

  async calibrate(confidence: number, wasCorrect: boolean): Promise<void> {
    this.agent.recordFeedback(confidence, wasCorrect);
    this.calibrationCount++;
  }

  async decide(input: string): Promise<DecisionResult> {
    const result = this.agent.process(input);
    // Self-assessment: counted for liveness only. It must NOT reach
    // recordFeedback: its `correctness` would be our own guess, and feeding
    // the subject's own verdict back as ground truth degenerates meta-d'.
    this.selfAssessmentCount++;
    return {
      decision: input,
      confidence: result.c2?.metacognitiveConfidence ?? 0.5,
      reasoning: `Processed via ConsciousAgent`,
    };
  }

  async assess(output: unknown): Promise<AssessmentResult> {
    const str = String(output);
    const score = str.length > 10 ? 0.8 : 0.5;
    this.selfAssessmentCount++;
    return {
      quality: score > 0.7 ? "high" : "medium",
      score,
      suggestions: score < 0.7 ? ["Provide more detailed output"] : [],
    };
  }

  /** Rolling window currently backing meta-d' (read-only copy). */
  getConfidenceHistory(): number[] {
    return this.agent.getConfidenceHistory();
  }

  /** Correctness window currently backing meta-d' (read-only copy). */
  getCorrectnessHistory(): boolean[] {
    return this.agent.getCorrectnessHistory();
  }

  async getMetaD(): Promise<MetaDReport> {
    const metrics = this.agent.getMetaDReport();
    return {
      metaDPrime: metrics.metaDPrime,
      sampleSize: this.calibrationCount,
      windowSize: this.agent.getConfidenceHistory().length,
      selfAssessCount: this.selfAssessmentCount,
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
