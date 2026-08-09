/**
 * claw-cog v6.3.0 — LoadEstimator
 * Estimates cognitive load from C0/C1/C2 layer outputs with configurable weights.
 */

import type { C0Result } from "../layers/c0.js";
import type { C1Result } from "../layers/c1.js";
import type { C2Result } from "../layers/c2.js";

export type LoadLevel = "normal" | "warning" | "overload";

export interface LoadEstimate {
  level: LoadLevel;
  score: number;
  breakdown: {
    attention: number;
    memory: number;
    complexity: number;
    metacognitive: number;
  };
  timestamp: number;
}

export interface WeightConfig {
  attention: number;
  memory: number;
  complexity: number;
  metacognitive: number;
}

const DEFAULT_WEIGHTS: WeightConfig = { attention: 0.25, memory: 0.25, complexity: 0.3, metacognitive: 0.2 };

export class LoadEstimator {
  private weights: WeightConfig;

  constructor(weights?: Partial<WeightConfig>) {
    this.weights = { ...DEFAULT_WEIGHTS, ...weights };
  }

  estimate(c0?: C0Result, c1?: C1Result, c2?: C2Result): LoadEstimate {
    const attention = c0 ? c0.activation * 0.7 : 0;
    const memory = c1 ? Math.min(1, c1.associations.length / 10) : 0;
    const complexity = c0 ? Math.min(1, c0.patterns.length / 5) : 0;
    const metacognitive = c2 ? 1 - c2.metacognitiveConfidence : 0;

    const w = this.weights;
    const score = Math.round(
      (attention * w.attention + memory * w.memory + complexity * w.complexity + metacognitive * w.metacognitive) * 1000
    ) / 1000;

    let level: LoadLevel;
    if (score > 0.85) level = "overload";
    else if (score > 0.7) level = "warning";
    else level = "normal";

    return { level, score, breakdown: { attention, memory, complexity, metacognitive }, timestamp: Date.now() };
  }
}
