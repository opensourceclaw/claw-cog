/**
 * claw-cog v6.2.0 — cog_state tool
 * Returns current cognitive state snapshot for DevClaw plugin.
 */

import type { StateSnapshot, CognitiveSnapshot } from "../visualization/state-snapshot.js";
import type { StateHistory } from "../visualization/state-history.js";
import type { StatePublisher } from "../visualization/state-publisher.js";
import type { LoadEstimate } from "../monitoring/load-estimator.js";

export interface CogStateInput {}

export interface CogStateOutput {
  snapshot: CognitiveSnapshot;
  timestamp: number;
  load?: LoadEstimate;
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
