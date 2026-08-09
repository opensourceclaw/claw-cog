# Detailed Design: claw-cog v6.2.0 — Cognitive State Visualization (Revised)

**From**: CodeAgent
**Date**: 2026-08-09
**PipelineId**: pipeline-20260809-cog620
**SubStage**: detailed-design
**Revision**: v2 (fixes design-review 3 critical issues)

---

## Revision Notes

| Issue | Root Cause | Fix |
|-------|-----------|-----|
| #1: Object model mismatch | Assumed C0/C1/C2 store state; they are stateless | Add `getLastProcessResult()` to ConsciousAgent |
| #2: Field type mismatches | Used invented fields instead of actual types | All fields now mapped to C0Result/C1Result/C2Result/MetaDResult |
| #3: Integration path | StateSnapshot had no data source | Wiring: ConsciousAgent → StateSnapshot → StateHistory → StatePublisher |

---

## 0. ConsciousAgent Change (`src/core/agent.ts` - MODIFY)

**Add last result storage to enable StateSnapshot**:

```typescript
export class ConsciousAgent {
  // ... existing fields ...
  private _lastProcessResult: {
    c0: C0Result;
    c1: C1Result;
    c2: C2Result;
    metaD?: MetaDResult;
    timestamp: number;
  } | null = null;

  process(input: string) {
    const c0 = this.c0.process(input);
    const memory = /* existing */;
    const c1 = this.c1.process(c0, memory);
    const metaD = /* existing */;
    const c2 = this.c2.process(c1, metaD);

    // NEW: store last result
    this._lastProcessResult = { c0, c1, c2, metaD, timestamp: Date.now() };

    return { c0, c1, c2, metaD };
  }

  /** NEW: Expose last process result for StateSnapshot. Returns null if no processing yet. */
  getLastProcessResult(): typeof this._lastProcessResult {
    return this._lastProcessResult;
  }

  /** NEW: Read tracking histories (read-only). */
  getConfidenceHistory(): number[] { return [...this._confidenceHistory]; }
  getCorrectnessHistory(): boolean[] { return [...this._correctnessHistory]; }
}
```

**Impact**: +12 lines. No behavior change to existing code. `_lastProcessResult` is updated atomically in `process()`.

---

## 1. StateSnapshot (`src/visualization/state-snapshot.ts`)

### Interface — Every field maps to a real type

```typescript
interface CognitiveSnapshot {
  /** From C0Result */
  c0: {
    patterns: string[];       // C0Result.patterns
    activation: number;       // C0Result.activation
    anomalies: string[];      // C0Result.anomalies
  };
  /** From C1Result */
  c1: {
    relevance: number;        // C1Result.relevance
    confidence: number;       // C1Result.confidence
    associations: string[];   // C1Result.associations
    intent: string;           // C1Result.intent
  };
  /** From C2Result */
  c2: {
    metacognitiveConfidence: number;  // C2Result.metacognitiveConfidence
    shouldProceed: boolean;           // C2Result.shouldProceed
    governance: GovernanceDecision;   // C2Result.governance
    reflection: string;               // C2Result.reflection
    calibrated: boolean;              // C2Result.calibrated
  };
  /** From MetaDResult (may be undefined if metaDEnabled=false) */
  metaD: {
    metaDPrime: number;       // MetaDResult.metaDPrime
    efficiency: number;        // MetaDResult.efficiency
    type1Accuracy: number;     // MetaDResult.type1Accuracy
    type2Accuracy: number;     // MetaDResult.type2Accuracy
  } | null;
  /** Derived */
  consciousnessLevel: "C0" | "C1" | "C2";
  timestamp: number;
}

class StateSnapshot {
  constructor(private agent: ConsciousAgent);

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
}
```

### Algorithm
- `getLastProcessResult()` -> extract each result field directly
- Determine level: C2 if `metaD && efficiency > 0.5`, C1 if `c1.confidence > 0.3`, C0 otherwise
- Spread arrays to ensure immutability (no shared references)
- If no processing done yet (`null`), return empty snapshot with zeros and empty arrays

### Error Handling
- `getLastProcessResult()` returns null before first `process()` call — return empty snapshot, never throw
- `capture()` is read-only on ConsciousAgent — no mutation

---

## 2. StateHistory (`src/visualization/state-history.ts`)

No changes from original design. Approved as-is. Summary:

```typescript
interface HistoryRecord {
  id: string;
  snapshot: CognitiveSnapshot;
  trigger: "manual" | "interval" | "state_change" | "tool";
  timestamp: number;
}

interface TrendReport {
  timeRange: { from: number; to: number };
  totalSnapshots: number;
  consciousnessDistribution: { C0: number; C1: number; C2: number };
  avgActivation: number;                // avg c0.activation
  avgConfidence: number;                // avg c1.confidence
  avgMetaCogConfidence: number;         // avg c2.metacognitiveConfidence
  avgMetaDPrime: number;                // avg metaD.metaDPrime
  avgEfficiency: number;                // avg metaD.efficiency
  trendDirection: "rising" | "falling" | "stable";
}
```

### Algorithm (unchanged)
- `record()`: push, auto-prune if > maxSize
- `query(from?, to?, limit?)`: filter by time, sorted desc
- `exportTrend(from, to)`: compute averages, compare first half vs second half of time window for trend direction
- `prune()`: remove records older than maxAgeMs

---

## 3. StatePublisher (`src/visualization/state-publisher.ts`)

No changes from original design. Approved as-is.

```typescript
type SnapshotSubscriber = (snapshot: CognitiveSnapshot) => void;

class StatePublisher {
  private subscribers: Map<string, SnapshotSubscriber>;
  subscribe(id: string, callback: SnapshotSubscriber): void;
  unsubscribe(id: string): void;
  publish(snapshot: CognitiveSnapshot): void;
}
```

---

## 4. cog_state Tool (`src/tools/cog_state.ts`)

No changes from original design. Approved as-is.

```typescript
interface CogStateInput {}
interface CogStateOutput { snapshot: CognitiveSnapshot; timestamp: number; }

async function cogState(snapshot: StateSnapshot, history: StateHistory, publisher: StatePublisher): Promise<CogStateOutput>;
```

---

## 5. Capability Integration

### ICognitionCapability Addition (`src/capabilities/ICognitionCapability.ts`)

Add one method (additive, no breaking changes):
```typescript
interface ICognitionCapability {
  // ... existing: calibrate, decide, assess, getMetaD ...
  getSnapshot(): Promise<CognitiveSnapshot>;  // NEW
}
```

### CognitionCapabilityAdapter Update (`src/capabilities/CognitionCapabilityAdapter.ts`)

```typescript
class CognitionCapabilityAdapter implements ICognitionCapability {
  private agent = new ConsciousAgent();
  private snapshot: StateSnapshot;   // NEW
  private history: StateHistory;     // NEW
  private publisher: StatePublisher; // NEW

  constructor(config?: AgentConfig) {
    this.agent = new ConsciousAgent(config);
    this.snapshot = new StateSnapshot(this.agent);    // wires agent → snapshot
    this.history = new StateHistory();
    this.publisher = new StatePublisher();
    // ... existing init ...
  }

  async getSnapshot(): Promise<CognitiveSnapshot> {
    const snap = this.snapshot.capture();
    this.history.record(snap, "manual");
    this.publisher.publish(snap);
    return snap;
  }
}
```

### Wiring Flow
```
ConsciousAgent.process()
  → stores _lastProcessResult
  → StateSnapshot(agent).capture()
    → reads getLastProcessResult()
    → maps C0Result/C1Result/C2Result/MetaDResult fields 1:1
    → returns CognitiveSnapshot
  → StateHistory.record(snapshot, trigger)
  → StatePublisher.publish(snapshot)
```

---

## 6. Index Exports (unchanged)

```
export { StateSnapshot } from "./visualization/state-snapshot.js";
export type { CognitiveSnapshot } from "./visualization/state-snapshot.js";
export { StateHistory } from "./visualization/state-history.js";
export type { HistoryRecord, TrendReport } from "./visualization/state-history.js";
export { StatePublisher } from "./visualization/state-publisher.js";
export { cogState } from "./tools/cog_state.js";
export type { CogStateInput, CogStateOutput } from "./tools/cog_state.js";
```

---

## 7. Field Mapping Summary (Issue #2 fix)

| CognitiveSnapshot field | Source type | Source field |
|------------------------|-------------|-------------|
| `c0.patterns` | C0Result | `patterns` |
| `c0.activation` | C0Result | `activation` |
| `c0.anomalies` | C0Result | `anomalies` |
| `c1.relevance` | C1Result | `relevance` |
| `c1.confidence` | C1Result | `confidence` |
| `c1.associations` | C1Result | `associations` |
| `c1.intent` | C1Result | `intent` |
| `c2.metacognitiveConfidence` | C2Result | `metacognitiveConfidence` |
| `c2.shouldProceed` | C2Result | `shouldProceed` |
| `c2.governance` | C2Result | `governance` |
| `c2.reflection` | C2Result | `reflection` |
| `c2.calibrated` | C2Result | `calibrated` |
| `metaD.metaDPrime` | MetaDResult | `metaDPrime` |
| `metaD.efficiency` | MetaDResult | `efficiency` |
| `metaD.type1Accuracy` | MetaDResult | `type1Accuracy` |
| `metaD.type2Accuracy` | MetaDResult | `type2Accuracy` |

Every field has a 1:1 mapping to an actual type field. No invented fields.

---

## File Summary (updated)

| File | Action | Lines |
|------|:------:|------:|
| `src/core/agent.ts` | MODIFY (+getLastProcessResult, +_lastProcessResult) | +12 |
| `src/visualization/state-snapshot.ts` | NEW | ~80 |
| `src/visualization/state-history.ts` | NEW | ~80 |
| `src/visualization/state-publisher.ts` | NEW | ~40 |
| `src/tools/cog_state.ts` | NEW | ~25 |
| `src/capabilities/ICognitionCapability.ts` | MODIFY (+1 method) | +3 |
| `src/capabilities/CognitionCapabilityAdapter.ts` | MODIFY (+3 fields, +1 method) | +25 |
| `src/index.ts` | MODIFY (+6 exports) | +13 |

**Total**: ~278 lines across 8 files (4 new + 4 modified). Zero breaking changes.
