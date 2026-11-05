# PLAN Stage: claw-cog v6.2.0 - Cognitive State Visualization

**Pipeline**: pipeline-20260809-cog620
**Version**: v6.2.0
**Date**: 2026-08-09
**Author**: ArchitectAgent
**Stage**: PLAN
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 1. Problem Statement

claw-cog v6.1.0 implements full C0-C1-C2 consciousness architecture with meta-d' assessment and capability layer (ICognitionCapability + IInferenceCapability). However, **cognitive states are not externally observable**:

1. **No snapshot API**: C0/C1/C2 states, meta-d' values, and consciousness levels exist internally but cannot be queried on demand
2. **No history tracking**: Cognitive state changes are ephemeral - no historical record of state transitions over time
3. **No external monitoring integration**: claw-obs (observation system) cannot subscribe to cognitive state changes

The consciousness system works but is a black box to external observers.

## 2. User Stories

### US-1: Cognitive State Snapshot
As a system operator, I want to query the current cognitive state (C0/C1/C2 levels, meta-d', confidence, workspace activity) via a `cog_state` tool, so that I can observe what the consciousness system is doing right now.

### US-2: State History Timeline
As a developer, I want to track historical cognitive state transitions, so that I can analyze how cognitive states evolve over time and correlate with task outcomes.

### US-3: External Monitoring
As a system architect, I want cognitive state metrics published to an observation channel, so that external monitoring systems (claw-obs) can subscribe and alert on cognitive state changes.

### US-4: Trend Export
As a developer, I want to export cognitive state trends as a structured report, so that I can feed them into analysis pipelines or RSI loops.

## 3. Acceptance Criteria

- [ ] `cog_state` tool: returns current cognitive state snapshot (C0/C1/C2, meta-d', workspace stats)
- [ ] StateHistory: tracks state transitions with timestamps, queryable by time range
- [ ] Trend export: produces structured summary of state changes over a time period
- [ ] Observation integration: cognitive metrics publishable to external subscribers
- [ ] All 214 existing tests pass + new tests
- [ ] `npm run build` succeeds
- [ ] CHANGELOG updated
- [ ] 9-Stage Pipeline execution (PLAN -> GOVERN)

## 4. Architecture Design (High-Level)

### Component Overview

```
claw-cog v6.2.0
├── src/
│   ├── visualization/          # NEW: Cognitive state visualization
│   │   ├── state-snapshot.ts    # NEW: Snapshot capture from C0/C1/C2 layers
│   │   ├── state-history.ts     # NEW: Historical state tracking + trend export
│   │   └── state-publisher.ts   # NEW: External monitoring integration
│   ├── tools/
│   │   └── cog_state.ts         # NEW: cog_state tool for DevClaw plugin
│   ├── capabilities/
│   │   ├── CognitionCapabilityAdapter.ts  # MODIFY: +getSnapshot()
│   │   └── ICognitionCapability.ts         # MODIFY: +snapshot method
│   └── index.ts                 # MODIFY: export new modules
├── tests/
│   ├── state-snapshot.test.ts    # NEW
│   ├── state-history.test.ts    # NEW
│   ├── state-publisher.test.ts   # NEW
│   ├── cog_state.test.ts        # NEW
│   └── ... existing tests
```

### Component Responsibilities

| Component | Responsibility | Input | Output |
|-----------|---------------|-------|--------|
| StateSnapshot | Capture current cognitive state from C0/C1/C2 layers + meta-d' | C0/C1/C2 layer instances, MetaDPrime | CognitiveSnapshot |
| StateHistory | Track state transitions over time; query by time range; export trends | CognitiveSnapshot events | HistoryRecord[], TrendReport |
| StatePublisher | Publish cognitive state changes to external subscribers (claw-obs) | CognitiveSnapshot events | Notification to subscribers |
| cog_state tool | DevClaw plugin tool that returns current snapshot | Tool invocation | Snapshot JSON |

### Data Flow

```
C0/C1/C2 Layers + MetaDPrime
  -> StateSnapshot.capture()
  -> CognitiveSnapshot (immutable point-in-time)
  -> StateHistory.record() (persisted)
  -> StatePublisher.publish() (notify external subscribers)

On-demand query:
  -> cog_state tool -> StateSnapshot.capture() -> JSON output

Trend analysis:
  -> StateHistory.query(timeRange) -> HistoryRecord[]
  -> StateHistory.exportTrend() -> TrendReport
```

### Relationship to Existing Components

```
C0 Layer (pattern matching)     ──┐
C1 Layer (global workspace)     ──┼──> StateSnapshot (v6.2.0 NEW)
C2 Layer (metacognition)        ──┤
MetaDPrime (assessment)          ──┤
GlobalWorkspace (broadcast stats)──┘         │
                                    ├──> StateHistory (v6.2.0 NEW)
                                    └──> StatePublisher (v6.2.0 NEW)
```

### Integration Points

| Component | Change Type |
|-----------|-------------|
| CognitionCapabilityAdapter | MODIFY: expose getSnapshot() |
| ICognitionCapability | MODIFY: add snapshot method to interface |
| index.ts | MODIFY: export new modules |
| GlobalWorkspace | READ-ONLY: consume getState() / broadcastCount |

## 5. Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Snapshot capture adds latency to cognitive processing | Performance | Snapshot is read-only, no side effects on C0/C1/C2 |
| StateHistory grows unbounded | Memory + disk | prune() method with maxAgeMs, default 24h |
| Existing 214 tests regression | Stability | 214 tests as regression baseline |
| claw-obs may not exist yet | Integration | StatePublisher uses simple subscriber pattern, no hard dep |

## 6. Version Update

`package.json`: 6.1.0 -> 6.2.0

## 7. Pipeline Plan (9-Stage)

| Stage | SubStages | Owner | Real Task |
|-------|----------|-------|-----------|
| PLAN | requirements, architecture, version-planning | ArchitectAgent | This document |
| CODE | detailed-design, design-review, implementation, code-review, unit-test | CodeAgent / ArchitectAgent | 3 new modules + tool + capability integration |
| BUILD | build-compile | ArchitectAgent | tsc |
| TEST | testing, acceptance | TestAgent | Edith independent verification |
| RELEASE | release, git-commit, release-approval | ArchitectAgent + Peter | Commit + approval |
| DEPLOY | deploy | ArchitectAgent | npm link + smoke test |
| OPERATE | operate, health-check | ArchitectAgent | Run cog_state, verify snapshot |
| OBSERVE | observe, metrics-collection, feedback | ArchitectAgent | Query history, check trend export |
| GOVERN | govern, rsi-trigger, audit | ArchitectAgent | Audit visualization results |

## Gate Checklist

- [x] plan-approval-gate: This document
- [x] requirements-review-gate: Problem Statement + User Stories + Acceptance Criteria
- [x] architecture-review-gate: Component Responsibilities + Data Flow + Risk Assessment
