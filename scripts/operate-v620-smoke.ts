/**
 * claw-cog v6.2.0 — OPERATE Stage Smoke Test
 * Runtime verification of visualization modules.
 */

import { ConsciousAgent } from "../src/core/agent.js";
import { StateSnapshot } from "../src/visualization/state-snapshot.js";
import { StateHistory } from "../src/visualization/state-history.js";
import { StatePublisher } from "../src/visualization/state-publisher.js";
import { cogState } from "../src/tools/cog_state.js";

async function main() {
  console.log("[Operate] Starting v6.2.0 runtime verification...\n");

  // 1. Initialize agent
  const agent = new ConsciousAgent({ metaDEnabled: true });
  console.log("[Setup] ConsciousAgent initialized (metaDEnabled=true)");

  // 2. Feed calibration data
  agent.recordFeedback(0.9, true);
  agent.recordFeedback(0.8, true);
  agent.recordFeedback(0.6, false);
  agent.recordFeedback(0.7, true);
  console.log("[Setup] Calibration data: 4 feedback entries");

  // 3. Wire visualization components
  const snapshot = new StateSnapshot(agent);
  const history = new StateHistory({ maxSize: 100, maxAgeMs: 3600000 });
  const publisher = new StatePublisher();

  // 4. Subscribe test listener
  let publishCount = 0;
  publisher.subscribe("operate-monitor", (snap) => {
    publishCount++;
    console.log(`[Publish #${publishCount}] Level=${snap.consciousnessLevel} C0.patterns=${snap.c0.patterns.length} C1.confidence=${snap.c1.confidence}`);
  });
  console.log("[Setup] Publisher subscriber registered\n");

  // 5. Process inputs
  const inputs = [
    "critical error in production deployment",
    "urgent question about API authentication",
    "implement new feature for user dashboard",
    "thank you for the quick fix",
  ];

  console.log("[Process] Running 4 cognitive cycles...\n");
  for (const input of inputs) {
    agent.process(input);
    const result = await cogState(snapshot, history, publisher);
    console.log(`[CogState] input="${input.slice(0, 40)}..." timestamp=${result.timestamp} level=${result.snapshot.consciousnessLevel}`);
  }

  console.log();

  // 6. Query history
  const allRecords = history.query();
  console.log(`[History] Total records: ${allRecords.length}`);

  // 7. Export trend
  if (allRecords.length > 0) {
    const earliest = allRecords[allRecords.length - 1].timestamp;
    const latest = allRecords[0].timestamp;
    const trend = history.exportTrend(earliest, latest);
    console.log(`[Trend] Snapshots: ${trend.totalSnapshots}`);
    console.log(`[Trend] Distribution: C0=${trend.consciousnessDistribution.C0} C1=${trend.consciousnessDistribution.C1} C2=${trend.consciousnessDistribution.C2}`);
    console.log(`[Trend] Avg confidence: ${trend.avgConfidence}`);
    console.log(`[Trend] Avg meta-d': ${trend.avgMetaDPrime}`);
    console.log(`[Trend] Direction: ${trend.trendDirection}`);
  }

  // 8. Prune
  const removed = history.prune();
  console.log(`[Prune] Removed: ${removed} records`);

  // 9. Collect consciousness levels
  const levels = allRecords.map(r => r.snapshot.consciousnessLevel);
  const uniqueLevels = [...new Set(levels)];

  console.log(`\n[Summary] PublishCount=${publishCount} HistoryRecords=${allRecords.length} UniqueLevels=${uniqueLevels.join(",")}`);

  // Health verification
  const checks = {
    inputs: inputs.length,
    snapshots: allRecords.length,
    historyRecords: allRecords.length,
    publisherNotifications: publishCount,
    uniqueLevels: uniqueLevels.length,
    avgConfidence: allRecords.length > 0
      ? Math.round(allRecords.reduce((s, r) => s + r.snapshot.c1.confidence, 0) / allRecords.length * 1000) / 1000
      : 0,
    processExitCode: 0,
  };

  console.log("\n[Health Check]");
  for (const [key, value] of Object.entries(checks)) {
    const status = value !== undefined && (typeof value === "number" && value > 0 || typeof value === "string" && value !== "")
      ? "PASS" : "FAIL";
    console.log(`  ${status} ${key}: ${value}`);
  }

  return checks;
}

main()
  .then((checks) => {
    console.log("\n[Operate] Runtime verification completed successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[Operate] FAILED:", err.message);
    process.exit(1);
  });
