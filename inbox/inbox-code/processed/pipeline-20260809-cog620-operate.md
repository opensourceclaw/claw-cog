# Task: claw-cog v6.2.0 - OPERATE Stage

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Date**: 2026-08-09
**Priority**: High
**PipelineId**: pipeline-20260809-cog620
**Version**: v6.2.0
**Stage**: OPERATE
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Background

DEPLOY Stage passed (npm link + push). Entering OPERATE Stage. This stage verifies that v6.2.0 modules actually work in a real runtime scenario, not just in unit tests.

## Task: Operate + Health Check + Metrics

### 1. Operate - Runtime Verification

Run the v6.2.0 visualization modules through a real cognitive cycle:

```typescript
// Create a script: scripts/operate-v620-smoke.ts

import { ConsciousAgent } from "./src/core/agent.js";
import { StateSnapshot } from "./src/visualization/state-snapshot.js";
import { StateHistory } from "./src/visualization/state-history.js";
import { StatePublisher } from "./src/visualization/state-publisher.js";
import { cogState } from "./src/tools/cog_state.js";

// 1. Initialize agent with meta-d' enabled
const agent = new ConsciousAgent({ metaDEnabled: true });

// 2. Feed calibration data
agent.recordFeedback(0.9, true);
agent.recordFeedback(0.8, true);
agent.recordFeedback(0.6, false);
agent.recordFeedback(0.7, true);

// 3. Process multiple inputs to generate state transitions
const inputs = [
  "critical error in production deployment",
  "urgent question about API authentication",
  "implement new feature for user dashboard",
  "thank you for the quick fix",
];

// 4. Wire visualization components
const snapshot = new StateSnapshot(agent);
const history = new StateHistory({ maxSize: 100, maxAgeMs: 3600000 });
const publisher = new StatePublisher();

// 5. Subscribe a test listener
let publishCount = 0;
publisher.subscribe("operate-monitor", (snap) => {
  publishCount++;
  console.log(`[Publish #${publishCount}] Level=${snap.consciousnessLevel} C0.patterns=${snap.c0.patterns.length} C1.confidence=${snap.c1.confidence}`);
});

// 6. Run cognitive cycle
for (const input of inputs) {
  agent.process(input);
  const result = await cogState(snapshot, history, publisher);
  console.log(`[CogState] timestamp=${result.timestamp} level=${result.snapshot.consciousnessLevel}`);
}

// 7. Query history
const allRecords = history.query();
console.log(`[History] Total records: ${allRecords.length}`);

// 8. Export trend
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

console.log(`\n[Summary] PublishCount=${publishCount} HistoryRecords=${allRecords.length}`);
```

Run it:
```bash
cd ~/workspace/osprojects/claw-cog
npx tsx scripts/operate-v620-smoke.ts
```

### 2. Health Check

Verify system health after operation:

- [ ] No memory leaks (process exits cleanly)
- [ ] No uncaught exceptions
- [ ] No unhandled promise rejections
- [ ] History records count matches expectations (should be 4)
- [ ] Publisher notified for each state change (should be 4)
- [ ] Trend report contains non-zero metrics

### 3. Metrics Collection

Record the following metrics from the operate run:

| Metric | Expected Value |
|--------|----------------|
| Total inputs processed | 4 |
| Total snapshots captured | 4 |
| Total history records | 4 |
| Total publisher notifications | 4 |
| Consciousness levels observed | At least C0 and C1 |
| Avg confidence | > 0 |
| Trend direction | One of: rising/falling/stable |
| Process exit code | 0 |

### 4. Prune Verification

Test history pruning works in runtime:

```typescript
// After operate, test prune
const removedCount = history.prune();
console.log(`[Prune] Removed: ${removedCount} records`);
```

---

## Acceptance Criteria

- [ ] Operate script runs to completion without errors
- [ ] 4 inputs processed, 4 snapshots captured
- [ ] Publisher notified 4 times
- [ ] History has 4 records
- [ ] Trend export has non-zero metrics (not all zeros)
- [ ] At least 2 different consciousness levels observed
- [ ] Process exits cleanly (exit code 0)
- [ ] No uncaught exceptions or rejections
- [ ] Prune works without error

---

## Output

Write operate report to:
`inbox/inbox-results/pipeline-20260809-cog620-operate-complete.md`

Include:
- Full script output (console logs)
- Metrics table with actual values
- Health check results
- Any issues encountered
- Uptime: start/end timestamps

---

## Project Location

`~/workspace/osprojects/claw-cog/`
