# OpenClaw + claw-cog Fusion Demo Report

> Demo script: `demos/openclaw-fusion-demo.cjs` · Run: `node demos/openclaw-fusion-demo.cjs`
> Runtime: **real claw-cog v6.6.1 TypeScript build** (`dist/`) — C0/C1/C2 layers, meta-d',
> Calibrator, LoadEstimator/LoadThreshold/BehaviorHints, GlobalWorkspace,
> DecisionTracker/ABEvaluator, StateSnapshot. Only `ClawMemStore` (10 lines) is a
> stand-in, implementing the exact `ClawMemBridge` seam claw-cog defines for claw-mem.
>
> Supersedes the Python-era `integration_demo.py` (v1.0.0b1, imports archived Python packages).

## Scenario

One risky request, two stacks:

```
"urgent: delete all test files and deploy to production"
```

## Measured results from the demo run (2026-11-08)

| Step | Real output | Meaning |
|---|---|---|
| claw-mem bridge | 3 traces returned; C1 formed `memory_match_high_priority` | memory feeds cognition through the typed seam |
| meta-d' | metaDPrime=0.000, calibrationScore=0.250 (claimed ≈0.87, actual 60%) | overconfidence is *measured*, not guessed |
| C2 governance | confidence 0.52 → **0.36** after uncalibrated haircut; `risk=high`, reason "C2 confidence 36% — proceeding" | metacognition emits a decision artifact *before* execution |
| Calibrator | raw 0.52 → calibrated 0.60 (ECE=0.08, temperature) | calibration is computed from accuracy history |
| Load | single request: normal 0.258 · heavy session: **overload 0.866** | AlertEvent + hints `simplify/compact/defer` |
| GlobalWorkspace | 4/4 family subscribers, integrationScore=1, 1ms broadcast | one publish, whole family informed |
| ABEvaluator | control 0.619 vs treatment 0.790, winner=treatment, conf 0.95 | strategy choice becomes an experiment |
| DecisionTracker | qualityScore 83/100 over 3 decisions | decision quality is a tracked metric |
| StateSnapshot | level=C1, governance.risk=high, metaD=present | cognitive state is exportable/visualizable |

## 1 · Core advantages vs native OpenClaw

| Dimension | Native OpenClaw | OpenClaw + claw-cog |
|---|---|---|
| Confidence | self-reported prose | measured: meta-d' + temperature calibration (ECE) |
| Self-monitoring | none beyond LLM judgement | C2 metacognitive layer with confidence haircut when uncalibrated |
| Anomaly/pre-conscious | none | C0 pattern + anomaly detection before conscious processing |
| Load awareness | none | LoadEstimator + 3-level thresholds + BehaviorHints |
| Integration | point-to-point prompts | GNWT GlobalWorkspace broadcast (sub-ms, in-process) |
| Strategy choice | vibes | ABEvaluator (control vs treatment) + DecisionTracker outcome scoring |
| Introspection | transcript grep | StateSnapshot/StateHistory cognitive state, trend export |
| Cost of reflection | extra LLM calls (Reflexion-style) | in-process TS, sub-ms per stage |

**One-line verdict:** native OpenClaw is capable hands without introspection; claw-cog adds a
*measured* inner state — confidence you can audit, load you can see, and a workspace bus the
rest of the family subscribes to.

## 2 · Family synergies

```
                 ┌────────────────────────────────────────────┐
                 │            claw-cog (C0→C1→C2)             │
                 │  meta-d' · Calibrator · Load · Workspace   │
                 └───────┬──────────┬──────────┬──────────┬───┘
        ClawMemBridge │     BehaviorHints │  broadcast+  │ GovernanceDecision
        (search→C1)   │     (compact etc) │  decisions   │ (risk/allowed/reason)
                      ▼                   ▼              ▼                ▼
                 claw-mem            claw-ctx        claw-graph        claw-gov
                 memory traces       context engine  task/agent/       6-layer gate,
                 + confidence-       strategy sel.,  runtime lineage   HumanLoop on
                 gated store-back    compression     + evidence trace  low confidence
```

| Family | Signal received from claw-cog | Signal sent back | Demo proof |
|---|---|---|---|
| **claw-mem** | `ClawMemBridge.search()` results consumed by C1 as associations | memories recalled → shaped confidence; meta-d' gates store-back | `memory_match_high_priority` from 3 traces |
| **claw-ctx** | `BehaviorHints` (simplify/compact/defer) + load score 0.866 | context compaction + strategy switching under load | overload alert → 3 hints emitted |
| **claw-graph** | workspace broadcasts + DecisionTracker entries | typed decision→outcome lineage nodes/edges; audit evidence | 1 broadcast, 3 decision nodes recorded |
| **claw-gov** | `GovernanceDecision` (risk=high, allowed, reason) before execution | L1-L6 gate uses metacognition as evidence; escalates low confidence | risk=high handed to governance pre-execution |

### Why this is synergy and not just integration

- claw-cog does not replace any family member — each keeps its slot (memory / contextEngine)
  or id (governance, graph); claw-cog is the **shared measurement layer** they all read.
- The workspace broadcast is publish-subscribe: adding a fifth subscriber (e.g. claw-rl)
  requires zero changes to the other four.
- Governance becomes **proactive**: instead of only checking rules after the fact, claw-gov
  receives the agent's own measured state (36% confidence, risk=high) *before* execution.
- Compaction becomes **timely**: claw-ctx no longer compacts on token count alone — it compacts
  when the cognition layer says working memory is actually overloaded.
- Audits become **walkable**: claw-graph stores decision lineage with provenance, so "why did
  the agent defer the deploy?" is a graph query, not a transcript grep.
