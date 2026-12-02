/**
 * claw-cog v6.0.0 — ICognitionCapability Interface
 */

export interface DecisionResult {
  decision: string;
  confidence: number;
  reasoning: string;
}

export interface AssessmentResult {
  quality: "high" | "medium" | "low";
  score: number;
  suggestions: string[];
}

export interface MetaDReport {
  metaDPrime: number;
  /** Calibration events with an EXTERNAL correctness judgement — what meta-d' is computed from. */
  sampleSize: number;
  /** Entries actually present in the rolling window (meta-d' caps it at 100). */
  windowSize: number;
  /** Self-assessment calls (decide/assess). Counted for liveness; never fed to meta-d'. */
  selfAssessCount: number;
  confidence: number;
  warning?: string;
}

import type { CognitiveSnapshot } from "../visualization/state-snapshot.js";

export interface ICognitionCapability {
  calibrate(confidence: number, wasCorrect: boolean): Promise<void>;
  decide(input: string): Promise<DecisionResult>;
  assess(output: unknown): Promise<AssessmentResult>;
  getMetaD(): Promise<MetaDReport>;
  /** v6.2.0 — Capture cognitive state snapshot */
  getSnapshot(): Promise<CognitiveSnapshot>;
}
