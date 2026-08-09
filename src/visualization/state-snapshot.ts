/**
 * claw-cog v6.2.0 — StateSnapshot
 * Captures current cognitive state from ConsciousAgent.
 */

import type { ConsciousAgent } from "../core/agent.js";
import type { GovernanceDecision } from "../types.js";
import type { LoadEstimate } from "../monitoring/load-estimator.js";

export interface CognitiveSnapshot {
  c0: {
    patterns: string[];
    activation: number;
    anomalies: string[];
  };
  c1: {
    relevance: number;
    confidence: number;
    associations: string[];
    intent: string;
  };
  c2: {
    metacognitiveConfidence: number;
    shouldProceed: boolean;
    governance: GovernanceDecision;
    reflection: string;
    calibrated: boolean;
  };
  metaD: {
    metaDPrime: number;
    efficiency: number;
    type1Accuracy: number;
    type2Accuracy: number;
  } | null;
  consciousnessLevel: "C0" | "C1" | "C2";
  load?: LoadEstimate;
  timestamp: number;
}

export class StateSnapshot {
  private agent: ConsciousAgent;

  constructor(agent: ConsciousAgent) {
    this.agent = agent;
  }

  capture(): CognitiveSnapshot {
    const last = this.agent.getLastProcessResult();
    if (!last) {
      return this.emptySnapshot();
    }

    return {
      c0: {
        patterns: [...last.c0.patterns],
        activation: last.c0.activation,
        anomalies: [...last.c0.anomalies],
      },
      c1: {
        relevance: last.c1.relevance,
        confidence: last.c1.confidence,
        associations: [...last.c1.associations],
        intent: last.c1.intent,
      },
      c2: {
        metacognitiveConfidence: last.c2.metacognitiveConfidence,
        shouldProceed: last.c2.shouldProceed,
        governance: last.c2.governance,
        reflection: last.c2.reflection,
        calibrated: last.c2.calibrated,
      },
      metaD: last.metaD ? {
        metaDPrime: last.metaD.metaDPrime,
        efficiency: last.metaD.efficiency,
        type1Accuracy: last.metaD.type1Accuracy,
        type2Accuracy: last.metaD.type2Accuracy,
      } : null,
      consciousnessLevel: this.determineLevel(last),
      timestamp: last.timestamp,
    };
  }

  private emptySnapshot(): CognitiveSnapshot {
    return {
      c0: { patterns: [], activation: 0, anomalies: [] },
      c1: { relevance: 0, confidence: 0, associations: [], intent: "" },
      c2: { metacognitiveConfidence: 0, shouldProceed: false,
        governance: { allowed: false, reason: "no data", risk: "high", layer: 0 },
        reflection: "", calibrated: false },
      metaD: null,
      consciousnessLevel: "C0",
      timestamp: Date.now(),
    };
  }

  private determineLevel(last: NonNullable<ReturnType<ConsciousAgent["getLastProcessResult"]>>): CognitiveSnapshot["consciousnessLevel"] {
    if (last.metaD && last.metaD.efficiency > 0.5) return "C2";
    if (last.c1.confidence > 0.3) return "C1";
    return "C0";
  }
}
