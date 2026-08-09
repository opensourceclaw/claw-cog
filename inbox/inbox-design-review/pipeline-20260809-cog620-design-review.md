# Design Review: claw-cog v6.2.0 - Cognitive State Visualization

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Date**: 2026-08-09
**Priority**: High
**PipelineId**: pipeline-20260809-cog620
**Version**: v6.2.0
**Stage**: CODE (design-review SubStage)
**SubStage**: design-review
**Gate**: design-review-gate
**GateStatus**: PENDING (NOT PASSED)
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Review Verdict: ❌ NOT PASSED - Revision Required

The detailed design has fundamental interface mismatches with actual code. Must fix before proceeding to implementation.

---

## Critical Issues (3 items, all blocking)

### Issue 1: StateSnapshot Constructor - Object Model Mismatch

**Problem**: Your design assumes C0Layer/C1Layer/C2Layer store last results internally. They do not. All three layers are **stateless processors** — `process()` returns a result object and discards it.

**Actual code** (`src/core/agent.ts`):
```typescript
export class ConsciousAgent {
  private c0: C0Layer;
  private c1: C1Layer;
  private c2: C2Layer;
  // c0/c1/c2 are stateless. Last results are NOT stored.

  process(input: string) {
    const c0 = this.c0.process(input);        // returns C0Result, not stored
    const c1 = this.c1.process(c0, memory);   // returns C1Result, not stored
    const metaD = computeMetaDPrime(this._confidenceHistory, this._correctnessHistory);
    const c2 = this.c2.process(c1, metaD);     // returns C2Result, not stored
    return { c0, c1, c2, metaD };
  }
}
```

**Your design assumed**:
- `c0.lastPatterns` → ❌ does not exist
- `c1.getState()` → ❌ does not exist (that's on GlobalWorkspace, not C1Layer)
- `c2.lastResult` → ❌ does not exist
- `metaDP.compute()` cached → ❌ MetaDPrime is stateless, data lives in ConsciousAgent

**Required Fix**: Redesign StateSnapshot to obtain data from `ConsciousAgent`. Two options:

- **Option A (recommended)**: Add a `getLastProcessResult()` method to `ConsciousAgent` that stores and returns the last `{ c0, c1, c2, metaD }` from `process()`. StateSnapshot receives this result.
- **Option B**: StateSnapshot receives the return value of `ConsciousAgent.process()` directly (caller passes it in).

Choose one and update the design accordingly.

### Issue 2: CognitiveSnapshot Fields - Type Mismatch with Actual Interfaces

**Problem**: Your `CognitiveSnapshot` interface uses fields that do not exist on the actual types. Here is the field-by-field audit:

#### C0 section

| Your Field | Actual Type (`C0Result` in `src/layers/c0.ts`) | Status |
|------------|------------------------------------------------|--------|
| `c0.active: boolean` | Does not exist | ❌ Remove |
| `c0.patterns: string[]` | `C0Result.patterns: string[]` | ✅ Rename source |
| `c0.patternCount: number` | Derive from `patterns.length` | ⚠️ Redundant, remove or compute |
| Missing | `C0Result.activation: number` | ❌ Add |
| Missing | `C0Result.anomalies: string[]` | ❌ Add |

#### C1 section

| Your Field | Actual Type (`C1Result` in `src/layers/c1.ts`) | Status |
|------------|------------------------------------------------|--------|
| `c1.workspaceContent: unknown` | Does not exist on C1Result | ❌ Remove or redirect to `WorkspaceState.content` |
| `c1.broadcastCount` | On `GlobalWorkspace.totalBroadcasts`, not C1 | ❌ Wrong source |
| `c1.lastBroadcastTimeMs` | On `WorkspaceState.broadcastTimeMs`, not C1 | ❌ Wrong source |
| Missing | `C1Result.relevance: number` | ❌ Add |
| Missing | `C1Result.confidence: number` | ❌ Add |
| Missing | `C1Result.associations: string[]` | ❌ Add |
| Missing | `C1Result.intent: string` | ❌ Add |

**Note**: If you want workspace stats, `StateSnapshot` needs access to `GlobalWorkspace` instance too, not just C1.

#### C2 section

| Your Field | Actual Type (`C2Result` in `src/layers/c2.ts`) | Status |
|------------|------------------------------------------------|--------|
| `c2.metacognitiveConfidence` | `C2Result.metacognitiveConfidence: number` | ✅ |
| `c2.lastAdjustmentType: string` | Does not exist. C2Result has `governance: GovernanceDecision` | ❌ Remove or use `governance` |
| `c2.confidenceDelta: number` | Does not exist on C2Result | ❌ Remove |
| Missing | `C2Result.shouldProceed: boolean` | ❌ Add |
| Missing | `C2Result.governance: GovernanceDecision` | ❌ Add |
| Missing | `C2Result.reflection: string` | ❌ Add |
| Missing | `C2Result.calibrated: boolean` | ❌ Add |

#### metaD section

| Your Field | Actual Type (`MetaDResult` in `src/assessment/meta_d_prime.ts`) | Status |
|------------|---------------------------------------------------------------|--------|
| `metaD.dPrime` | Actual field is `MetaDResult.metaDPrime` | ❌ Wrong name |
| `metaD.sampleSize` | Does not exist on MetaDResult | ❌ Remove (sample size is in ConsciousAgent._confidenceHistory.length) |
| Missing | `MetaDResult.efficiency: number` | ❌ Add |
| Missing | `MetaDResult.type1Accuracy: number` | ❌ Add |
| Missing | `MetaDResult.type2Accuracy: number` | ❌ Add |

**Required Fix**: Update `CognitiveSnapshot` interface so every field maps to a real field on `C0Result`, `C1Result`, `C2Result`, `MetaDResult`, or `WorkspaceState`. Remove invented fields.

### Issue 3: ConsciousAgent Getter / Integration Path

**Problem**: `CognitionCapabilityAdapter` currently creates a `ConsciousAgent` internally (private field). Your design says to construct `StateSnapshot` in the Adapter constructor, but `StateSnapshot` needs the last process result from `ConsciousAgent`, which is not exposed.

**Current code** (`src/capabilities/CognitionCapabilityAdapter.ts`):
```typescript
export class CognitionCapabilityAdapter implements ICognitionCapability {
  private agent = new ConsciousAgent();
  // No way to get last c0/c1/c2/metaD result
```

**Required Fix**: Define explicitly:
1. What method to add to `ConsciousAgent` (e.g., `getLastProcessResult(): { c0: C0Result; c1: C1Result; c2: C2Result; metaD: MetaDResult } | null`)
2. How `CognitionCapabilityAdapter` wires `ConsciousAgent` → `StateSnapshot` → `StateHistory` → `StatePublisher`
3. Whether `StateSnapshot` also needs `GlobalWorkspace` reference for workspace stats (if yes, how Adapter provides it)

---

## Approved Parts (no changes needed)

- ✅ StateHistory: Array structure, prune strategy, TrendReport design
- ✅ StatePublisher: Map<string, Subscriber>, try/catch isolation
- ✅ cog_state tool: dependency injection pattern
- ✅ Error handling philosophy: null-safe, no-throw on read
- ✅ Backward compatibility: additive-only to ICognitionCapability
- ✅ index.ts export patterns and paths
- ✅ File structure (7 new + 4 modified)

---

## Action Required

1. Fix all 3 critical issues listed above
2. Update the detailed design document at `inbox/inbox-results/pipeline-20260809-cog620-detailed-design.md`
3. Reply in `inbox/inbox-results/` with revised design

**Do NOT proceed to implementation SubStage until design-review-gate passes.**

---

## Project Location

`~/workspace/osprojects/claw-cog/`
