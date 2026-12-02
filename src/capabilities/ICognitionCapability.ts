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
  // The three counters below are deliberately distinct; read them together:
  //   sampleSize      lifetime calibration events WITH an external verdict
  //                   (what cog_calibrate records)
  //   windowSize      samples actually inside the rolling window right now.
  //                   ConsciousAgent caps the window at 100, so once more than
  //                   100 calibration events have been recorded metaDPrime is
  //                   computed from windowSize samples, NOT from sampleSize.
  //   selfAssessCount decide()/assess() calls (liveness only, never meta-d')
  // Nothing in this report is named "what meta-d' was computed from"; if you
  // need that number, use windowSize.
  /** Lifetime calibration events that carried an external correctness verdict. */
  sampleSize: number;
  /** Samples currently inside the rolling window — the inputs meta-d' consumed. */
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
