/**
 * claw-cog v6.3.0 — LoadThreshold
 * Configurable threshold detection with alert events.
 */

import type { LoadLevel, LoadEstimate } from "./load-estimator.js";

export interface ThresholdConfig {
  normal: number;
  warning: number;
  overload: number;
}

export interface AlertEvent {
  level: LoadLevel;
  previousLevel: LoadLevel;
  crossedAt: number;
  loadScore: number;
  message: string;
}

const DEFAULT_THRESHOLDS: ThresholdConfig = { normal: 0.4, warning: 0.7, overload: 0.85 };

export class LoadThreshold {
  private config: ThresholdConfig;
  private previousLevel: LoadLevel = "normal";

  constructor(config?: Partial<ThresholdConfig>) {
    this.config = { ...DEFAULT_THRESHOLDS, ...config };
  }

  evaluate(estimate: LoadEstimate): AlertEvent | null {
    const level = this.classify(estimate.score);
    if (level === this.previousLevel) return null;
    const alert: AlertEvent = {
      level, previousLevel: this.previousLevel, crossedAt: Date.now(),
      loadScore: estimate.score,
      message: `Load ${this.previousLevel} -> ${level} (score: ${estimate.score})`,
    };
    this.previousLevel = level;
    return alert;
  }

  getPreviousLevel(): LoadLevel { return this.previousLevel; }

  private classify(score: number): LoadLevel {
    if (score > this.config.overload) return "overload";
    if (score > this.config.warning) return "warning";
    return "normal";
  }
}
