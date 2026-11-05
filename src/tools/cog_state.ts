/**
 * claw-cog v6.2.0 — cog_state tool
 * Returns current cognitive state snapshot for DevClaw plugin.
 */

import type { StateSnapshot, CognitiveSnapshot } from "../visualization/state-snapshot.js";
import type { StateHistory } from "../visualization/state-history.js";
import type { StatePublisher } from "../visualization/state-publisher.js";
import type { LoadEstimate } from "../monitoring/load-estimator.js";
import { CogStrategy, type TaskType, type LoadLevel, type StrategyOutput } from "../types";
import { getStrategyProfile } from "../strategy/StrategyCatalog";

export interface CogStateInput {}

export interface CogStateOutput {
  snapshot: CognitiveSnapshot;
  timestamp: number;
  load?: LoadEstimate;
}

export function getCurrentStrategy(taskType: TaskType = "code_analysis", loadLevel: LoadLevel = "low", currentMemoryMb = 128): StrategyOutput {
  let strategy: CogStrategy;
  if (loadLevel === "critical" || loadLevel === "high") {
    strategy = CogStrategy.Conservative;
  } else if (taskType === "code_analysis") {
    strategy = CogStrategy.Focused;
  } else if (taskType === "reflection") {
    strategy = CogStrategy.Conservative;
  } else {
    strategy = CogStrategy.Exploratory;
  }
  return { selectedStrategy: strategy, profile: getStrategyProfile(strategy), confidence: 0.7 };
}

export async function cogState(
  snapshot: StateSnapshot,
  history: StateHistory,
  publisher: StatePublisher,
  _input: CogStateInput = {},
): Promise<CogStateOutput> {
  const snap = snapshot.capture();
  history.record(snap, "tool");
  publisher.publish(snap);
  return { snapshot: snap, timestamp: Date.now(), load: snap.load };
}
