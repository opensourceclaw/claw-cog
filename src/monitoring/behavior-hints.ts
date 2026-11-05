/**
 * claw-cog v6.3.0 — BehaviorHints
 * Generates behavior suggestions when cognitive load is elevated.
 * Uses alert parameter to boost priority on level transitions.
 */

import type { LoadEstimate } from "./load-estimator.js";
import type { AlertEvent } from "./load-threshold.js";

export type HintType = "defer" | "simplify" | "compact";

export interface BehaviorHint {
  type: HintType;
  priority: number;
  message: string;
  suggestedAt: number;
}

export class BehaviorHints {
  suggest(estimate: LoadEstimate, alert?: AlertEvent | null): BehaviorHint[] {
    const hints: BehaviorHint[] = [];
    const score = estimate.score;
    let boost = 0;
    let suddenSpike = false;

    if (alert) {
      boost = 0.1;
      if (alert.previousLevel === "normal" && alert.level === "overload") {
        suddenSpike = true;
      }
    }

    if (score > 0.7) {
      hints.push({
        type: "simplify",
        priority: Math.min(1, Math.round(score * 100) / 100 + boost),
        message: "Cognitive load elevated. Consider simplifying output and reducing detail.",
        suggestedAt: Date.now(),
      });
    }

    if (score > 0.85) {
      hints.push({
        type: "compact",
        priority: Math.min(1, 0.9 + boost),
        message: "High cognitive load. Compact context to free working memory.",
        suggestedAt: Date.now(),
      });
      hints.push({
        type: "defer",
        priority: suddenSpike ? 1 : Math.min(1, 0.95 + boost),
        message: "Overload detected. Defer non-critical tasks until load drops below threshold.",
        suggestedAt: Date.now(),
      });
    }

    return hints;
  }
}
