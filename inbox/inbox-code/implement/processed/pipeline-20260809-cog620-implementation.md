# Task: claw-cog v6.2.0 - Implementation (CODE Stage SubStage: implementation)

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Date**: 2026-08-09
**Priority**: High
**PipelineId**: pipeline-20260809-cog620
**Version**: v6.2.0
**Stage**: CODE (implementation SubStage)
**SubStage**: implementation
**AllowedExecutor**: CodeAgent
**RequiresGate**: design-review-gate (PASSED)
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Background

The detailed design for claw-cog v6.2.0 (Cognitive State Visualization) has been reviewed and approved. Design-review-gate is PASSED. You are now cleared to implement the code.

## Approved Design Document

`inbox/inbox-results/pipeline-20260809-cog620-detailed-design.md` (Revision v2)

Read it first - it contains all interface definitions, method signatures, and wiring details.

## Implementation Scope

### 1. MODIFY: `src/core/agent.ts` (+12 lines)

Add to `ConsciousAgent`:
- `_lastProcessResult` private field: stores `{ c0, c1, c2, metaD, timestamp } | null`
- In `process()`: store result to `_lastProcessResult` before returning
- `getLastProcessResult()`: returns `_lastProcessResult`
- `getConfidenceHistory()`: returns copy of `_confidenceHistory`
- `getCorrectnessHistory()`: returns copy of `_correctnessHistory`

### 2. NEW: `src/visualization/state-snapshot.ts` (~80 lines)

Implement per approved design:
- `CognitiveSnapshot` interface (all fields mapped 1:1 to C0Result/C1Result/C2Result/MetaDResult)
- `StateSnapshot` class: constructor takes `ConsciousAgent`, `capture()` returns `CognitiveSnapshot`
- Handle null case (no process yet) -> return empty snapshot with zeros/empty arrays
- Array spread copies for immutability

### 3. NEW: `src/visualization/state-history.ts` (~80 lines)

Implement per approved design (unchanged from original):
- `HistoryRecord` interface
- `TrendReport` interface (updated field names: avgActivation, avgConfidence, avgMetaCogConfidence, avgMetaDPrime, avgEfficiency, trendDirection)
- `StateHistory` class: `record()`, `query()`, `exportTrend()`, `prune()`
- In-memory Array storage, auto-prune at maxSize (default 10000), maxAgeMs (default 86400000)

### 4. NEW: `src/visualization/state-publisher.ts` (~40 lines)

Implement per approved design (unchanged from original):
- `SnapshotSubscriber` type
- `StatePublisher` class: `subscribe()`, `unsubscribe()`, `publish()`, `subscriberCount` getter
- try/catch per subscriber, console.error on failure, continue to next

### 5. NEW: `src/tools/cog_state.ts` (~25 lines)

Implement per approved design (unchanged from original):
- `CogStateInput`, `CogStateOutput` interfaces
- `cogState()` async function with dependency injection (StateSnapshot, StateHistory, StatePublisher)

### 6. MODIFY: `src/capabilities/ICognitionCapability.ts` (+3 lines)

Add `getSnapshot(): Promise<CognitiveSnapshot>` to interface.

### 7. MODIFY: `src/capabilities/CognitionCapabilityAdapter.ts` (+25 lines)

- Add `StateSnapshot`, `StateHistory`, `StatePublisher` private fields
- Initialize in constructor
- Implement `getSnapshot()`: capture -> record -> publish -> return

### 8. MODIFY: `src/index.ts` (+13 lines)

Add exports per approved design (6 export statements).

### 9. NEW: Unit Tests (4 files)

| File | Coverage |
|------|----------|
| `tests/state-snapshot.test.ts` | capture() with data, capture() when null, immutability, field mapping correctness |
| `tests/state-history.test.ts` | record(), query() with time filter, exportTrend() with data, exportTrend() empty, prune() by age and size |
| `tests/state-publisher.test.ts` | subscribe/unsubscribe, publish to multiple, one failing subscriber doesn't block others |
| `tests/cog_state.test.ts` | tool returns snapshot + timestamp, records to history, publishes |

## Version Update

Update `package.json`: `6.1.0` -> `6.2.0`

## Important Notes

- All content in **English**
- Follow existing code patterns (copyright header, export style)
- Use `.js` extensions in import paths (matching existing codebase convention)
- Zero breaking changes to existing methods
- `GovernanceDecision` type is imported from `src/types.ts`

---

## Acceptance Criteria

- [ ] `npm run build` succeeds (tsc clean)
- [ ] All existing tests pass (214+ baseline)
- [ ] All 4 new test files pass
- [ ] `git status` shows only expected changes
- [ ] CHANGELOG.md updated with v6.2.0 entry

---

## Output

After completion, write a results report to:
`inbox/inbox-results/pipeline-20260809-cog620-implementation-complete.md`

Include:
- Completion status
- Files created/modified (with line counts)
- Test results (pass/fail counts)
- Build output
- Any issues encountered

---

## Project Location

`~/workspace/osprojects/claw-cog/`
