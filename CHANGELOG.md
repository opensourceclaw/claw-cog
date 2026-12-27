# claw-cog Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),

## [7.1.0] - 2026-12-02

### Added

- **`cog_calibrate` tool** — the only entry point that feeds meta-d'. It records `{ confidence, wasCorrect }` where the correctness verdict comes from **outside** the model (a human 👍/👎, a test result, a CI outcome). Without it there is no way to produce a calibration sample, which is why `sampleSize` stayed at 0.
- **`cog_status` now reports three counters** instead of one ambiguous `sampleSize`:
  - `sampleSize` — calibration events backed by an external verdict (what meta-d' is computed from)
  - `windowSize` — entries actually in the rolling window (capped at 100)
  - `selfAssessCount` — `decide`/`assess` calls, counted for liveness only

### Changed

- **`decide()` / `assess()` no longer feed meta-d'.** Self-assessments previously would have had to carry a `wasCorrect` flag that only the model itself could supply; using the subject's own verdict as ground truth degenerates meta-d' (no false alarms are ever produced). They are still counted, via `selfAssessCount`, so the components' liveness remains observable.

## [7.0.2] - 2026-12-02

### Fixed

- **`normInv` returned wrong standard-normal quantiles, invalidating every meta-d' number.** All three branches were faulty: both tails had a flipped sign, the tail magnitude was off, and the central branch boundary was wrong.

  Measured before the fix:

  | p | shipped | correct |
  |---|---|---|
  | 0.01 | +2.109 | -2.326 |
  | 0.05 | +1.702 | -1.645 |
  | 0.25 | -1.258 | -0.674 |
  | 0.75 | +1.258 | +0.674 |
  | 0.99 | -2.109 | +2.326 |

  Consequence: `dPrime = zHit - zFA` was sign-inverted whenever the hit rate was below the false-alarm rate and numerically off everywhere else, so `metaDPrime` could not be interpreted. A well-calibrated rater scored **-4.22** and now scores **+4.65**.

  Replaced with Peter Acklam's rational approximation (|error| < 1.15e-9), with the tail branches returning the correct sign.

### Tests

- `tests/meta-d-norminv.test.ts` (23): standard normal quantiles at 15 points asserted against tabulated values, antisymmetry, monotonicity, and `dPrime` sign/magnitude for chance-level, good, and inverted detection, plus a non-negative meta-d' for a perfectly separated rater. 18 of the 23 fail against the previous implementation.

## [7.0.1] - 2026-11-30

### Added

- **reload.turnHandover (#4)** — manifest opts into OpenClaw 2026.11.5 reload handover.

## [7.0.0] - 2026-11-30

### Changed — breaking

- **zod `^3.22.0` → `^4.6.6`** (resolved 4.6.7). This clears the zod high advisory
  (constrained-collection memory exhaustion) inherited by consumers such as
  `@opensourceclaw/claw-rsi`. claw-cog does not import zod directly in its source; the
  upgrade is dependency-surface only. Consumers that pinned a zod 3 peer alongside
  claw-cog must move to zod 4.
- Full suite remains green: 39 files / 314 tests.

## [6.6.0] - 2026-08-22

### Added

- **pi agent adapter** (`pi_plugin/`): 3 cognitive tools wrapped as pi `AgentTool` definitions (TypeBox schema), `package.json` exports `./pi`, `tsconfig.pi.json` isolates type checking. Depends on `@earendil-works/pi-agent-core >= 0.84.2` (peer), `@sinclair/typebox` (dev).

## [6.4.0] - 2026-08-11

## [6.5.0] - 2026-08-11

### Added
- ABEvaluator: A/B comparison engine for strategy paths (control vs treatment)
- DecisionTracker: Decision quality tracking with outcome scoring
- DashboardData: JSON export for claw-eva consumption
- New types: ABResult, DecisionEntry, DashboardExport
- 4 new test files, total 294 tests

### Added
- Adaptive Cognitive Strategies: StrategyCatalog, StrategySelector, StrategyFeedback, SelfTuning
- CogStrategy enum (Focused / Exploratory / Conservative) with strategy profiles
- Weight-matrix based strategy selection by taskType x loadLevel
- EMA-based (alpha=0.3) self-tuning from feedback metrics
- getCurrentStrategy() integration in cog_state.ts
- 5 new test files (18 tests), total 269 tests
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [6.3.0] - 2026-08-10

### Added
- **LoadEstimator** (`src/monitoring/load-estimator.ts`): Real-time cognitive load estimation from C0/C1/C2 (attention, memory pressure, task complexity, metacognitive) with configurable weights
- **LoadThreshold** (`src/monitoring/load-threshold.ts`): Configurable 3-level threshold detection (normal/warning/overload) with AlertEvent generation on level transitions
- **BehaviorHints** (`src/monitoring/behavior-hints.ts`): Load-aware behavior suggestions (defer/simplify/compact) with alert-boosted priority and sudden spike detection

### Changed
- `CognitiveSnapshot`: added optional `load?: LoadEstimate` field
- `TrendReport`: added `avgLoad` and `loadTrend` fields
- `cog_state` tool output: includes load information
- `src/index.ts`: +6 exports (LoadEstimator, LoadThreshold, BehaviorHints + types)

### Tests
- 16 new tests across 3 files (251 total, 0 regressions)
- TestAgent independent verification: PASS

## [6.2.0] - 2026-08-09

### Added
- **StateSnapshot** (`src/visualization/state-snapshot.ts`): Capture cognitive state (C0/C1/C2 + meta-d') from ConsciousAgent
- **StateHistory** (`src/visualization/state-history.ts`): Track state transitions over time with query and trend export
- **StatePublisher** (`src/visualization/state-publisher.ts`): Pub/sub mechanism for cognitive state change notifications
- **cog_state tool** (`src/tools/cog_state.ts`): DevClaw plugin tool returning current cognitive snapshot as JSON
- `ConsciousAgent.getLastProcessResult()`: Expose last process result for snapshot capture
- `ConsciousAgent.getConfidenceHistory()`/`getCorrectnessHistory()`: Read-only access to calibration data
- `ICognitionCapability.getSnapshot()`: New interface method

### Tests
- 21 new tests (235 total, 0 regressions)
- Edith independent verification: PASS

## [6.1.0] - 2026-08-01

### Added
- **IInferenceCapability** — infer/batchInfer/getStatus interface for OpenClaw Runtime
- **InferenceCapabilityAdapter** — wraps ConsciousAgent for inference execution
- **ICognitionCapability + CognitionCapabilityAdapter** — exported to public API

### Changed
- All existing exports preserved (backward-compatible)

## [5.12.0] - 2026-07-31

### Changed

- **TypeScript Migration Complete**
  - Python tests reduced: 54 → 10 (target ≤10 ✅)
  - New TypeScript tests: agent, bridge, boundary, c1, reflective, indicators
  - Removed .pytest_cache and tests/__pycache__
  - All 214 tests pass

### Fixed

- **ESLint Errors**
  - meta_d_prime.ts: removed unused variables
  - bridge.ts: added type safety
  - cli/commands.ts: cleaned up imports

## [5.11.0] - 2026-07-19

### Added

- **Production Dependencies**
  - zod: Schema validation
  - axios: HTTP client
  - dotenv: Environment configuration

- **ESLint + Prettier Configuration**
  - `.eslintrc.json` — TypeScript rules, naming conventions, import ordering
  - `.prettierrc` — Code formatting config
  - `.eslintignore` — Ignore dist, node_modules, etc.

- **Enhanced Error Handling**
  - `ExecutionError`: Action execution failures
  - `VerificationError`: Verification check failures
  - `PolicyViolationError`: Policy rule violations
  - `InputValidationError`: Input validation failures
  - `TimeoutError`: Operation timeout handling
  - `ErrorCode` enum for programmatic error handling

- **CLI Implementation**
  - `src/cli/index.ts` — CLI entry point
  - `src/cli/commands.ts` — Command implementations
  - Commands: `run <task>`, `verify <input>`, `version`, `help`
  - Options: `--verbose`, `--json`

### Changed

- Updated `package.json` version: 5.10.0 → 5.11.0
- Added npm scripts: `lint`, `lint:fix`, `format`, `format:check`
- Enhanced `ActionExecutor.register()` with input validation
- Enhanced `ActionExecutor.execute()` with error wrapping
- Enhanced `VerificationOrchestrator.register()` with input validation
- Enhanced `PolicyEnforcer.addPolicy()` with input validation
- Enhanced `PolicyEnforcer.evaluate()` with input validation
- Enhanced `TaskTypeDetector` constructor with pattern validation

### Tests

- 177 tests passing, 0 failures

## [5.4.0] - 2026-07-06

### Added

- **Task Type Detection Module** (`src/modules/task-type/`)
  - TaskTypeDetector: Detect task types from input text
  - TaskContextAdapter: Adapt context based on task type
  - Support for 10 task types: code_generation, code_review, analysis, planning, debugging, documentation, question, bug_fix, refactoring, test_write
  - Keyword matching + pattern recognition for detection
  - Confidence scoring for detection results
  - Context enrichment with relevant memories
  - Recommended actions for each task type

- **New Files**
  - `src/modules/task-type/types.ts` - Type definitions
  - `src/modules/task-type/patterns.ts` - Task type patterns
  - `src/modules/task-type/detector.ts` - TaskTypeDetector implementation
  - `src/modules/task-type/adapter.ts` - TaskContextAdapter implementation
  - `src/modules/task-type/index.ts` - Module exports
  - `tests/task-type.test.ts` - Unit tests

### Test Coverage

- Test count: 177 tests (from 154)
- Coverage: 81.21% statements, 70.94% branches, 71.27% functions, 86.2% lines

## [5.3.0] - 2026-07-06

## [5.2.0] - 2026-06-02

### Added

- **Execution Layer (E)** — Full TypeScript implementation
  - ActionExecutor: register handlers, execute actions, rollback failed actions
  - Default handlers: memory_query, consciousness_trigger, metacognitive_reflect
  - Types: ExecutionContext, ActionResult, ExecutionStatus

- **Verification Layer (V)** — Full TypeScript implementation
  - OutputValidator: quality scoring, confidence calibration tracking
  - QualityAssessor: completeness, coherence, relevance metrics
  - ConsistencyChecker: contradiction detection across outputs

- **Governance Layer (G)** — Full TypeScript implementation
  - SafetyBoundary: rule-based guard (max length, blocked patterns, min score)
  - PermissionController: allowlist/denylist for actions
  - AuditLogger: timestamped audit trail, status filtering
  - Guardrails orchestrator: boundary → permission → audit pipeline

- **ConsciousAgent Integration**
  - New public fields: executor, validator, guardrails
  - New act() method: validate → guard → execute
  - 100% backward compatible

### ETCLOVG Coverage

```
claw-cog v5.2.0  E    T    C    L    O    V    G
─────────────────────────────────────────────────
                 ✅   ✅   ✅   ⚠️   ✅   ✅   ✅
```

### Tests

- 46 new tests (12 execution + 16 verification + 18 governance)
- Total: 59 tests (4 files), zero regressions

## [3.1.0] - 2026-05-24

### Added - Execution Layer (Action Execution)
- **ActionExecutor**: Dispatch cognitive decisions to registered handlers
  - Handler registration and management
  - Single and batch execution support
  - Automatic rollback on batch failure
- **ExecutionContext**: Execution environment with session/task metadata
- **ActionResult**: Structured execution result with status, output, rollback info
- **RollbackManager**: LIFO snapshot-based rollback mechanism
- **Action Handlers**:
  - `MemoryActionHandler`: store/retrieve/update/delete with claw-mem bridge
  - `LearningActionHandler`: feedback signal processing, policy update/store
  - `ExternalActionHandler`: Safe external actions (URL filtering for localhost/file://)
- **ConsciousAgent Integration**:
  - `enable_execution()`: Enable execution layer
  - `process_and_execute()`: Process input and execute extracted actions
  - `_extract_actions()`: Convert volition intentions + observation anomalies to executable Actions
- **Test Suite**: 74 tests (unit + integration) for execution layer

### Changed
- Architecture: ETCLOVG → ETCLOVG+E (Execution layer added)
- Pipeline: `Output` now followed by optional `Execution` stage
- Version bumped from 3.0.0 to 3.1.0 (MINOR: execution capability)

### Version Semantics Updated
- **v1.x**: Basic Consciousness (C0-C1-C2 + GWT)
- **v2.x**: Temporal Consciousness (+ ITCMA) 
- **v3.x**: Autonomous Consciousness (+ Volition + Observation + Execution)
- **v4.x**: Perceptual Presence (+ PP, planned)

## [3.0.0] - 2026-05-24

### Added - ETCLOVG Architecture (Autonomous Consciousness)
- **Observation Layer (O)**: Anomaly detection, self monitoring
  - `ObservationEngine`: Process inputs and detect anomalies
  - `SelfMonitor`: Continuous self-assessment
  - `AnomalyDetector`: Pattern-based anomaly detection
  - `SeverityLevel`: Anomaly severity classification
- **Volition Layer (V)**: Goal tracking, intention selection
  - `VolitionEngine`: Manage goals and intentions
  - `GoalTracker`: Track goal progress and status
  - `IntentionBuffer`: Buffer and prioritize intentions
  - `IntentionConflict`: Detect and resolve intention conflicts
- **ETCLOVG Pipeline**: O → V → C2 → C1 → C0 processing flow
- **Extended Result Type**: `ConsciousnessResultWithVO` with goals, observations, anomalies
- **OpenClaw Plugin Bridge**: JSON-RPC interface for integration

### Changed
- Version bumped from 1.5.0 to 3.0.0 (MAJOR: autonomous consciousness architecture)
- Architecture renamed to ETCLOVG (Extended Temporal Consciousness Layer)
- ITCMA version reference updated to v2.0.0

### Version Semantics Redefined
- **v1.x**: Basic Consciousness (C0-C1-C2 + GWT)
- **v2.x**: Temporal Consciousness (+ ITCMA) 
- **v3.x**: Autonomous Consciousness (+ Volition + Observation)
- **v4.x**: Perceptual Presence (+ PP, planned)

## [2.0.0] - 2026-05-16 (Renamed from v1.5.0)

### Added - ITCMA Architecture (Temporal Consciousness)
- **ITCMA**: Integrated Temporal Consciousness Model Architecture
- `ConsciousnessResultWithTime`: Extended result with temporal events, patterns, conflicts, and deadline alerts
- `TemporalPerception` integration at C0 level (event detection from input streams)
- `TemporalUnderstanding` integration at C1 level (pattern recognition, schedule inference, deadline awareness)
- `TemporalPrediction` integration at C2 level (future event prediction, conflict detection, resolution suggestion)
- Time-aware memory features in `ClawMemBridge`:
  - `apply_time_decay()`: Exponential time-based relevance decay
  - `search_by_time_range()`: Memory search within datetime ranges
  - `store_with_temporal()`: Store memories with timestamp metadata
  - `get_temporal_stats()`: Temporal memory statistics
- Temporal configuration fields: `temporal_enabled`, `temporal_horizon_days`, `temporal_retention_capacity`, `temporal_decay_rate`, `temporal_confidence_threshold`
- `enable_temporal` parameter on `ConsciousAgent.process()` for runtime toggle
- Temporal metrics in `ConsciousAgent.get_metrics()`
- Integration test suite (36 tests) covering full temporal pipeline

### Changed
- `ConsciousAgent.__init__`: Now initializes temporal modules by default
- `ConsciousAgent.process()`: Returns `ConsciousnessResultWithTime` when temporal enabled
- `ConsciousAgent.reset()`: Resets temporal module state
- `ConsciousAgent.get_metrics()`: Includes temporal perception/understanding/prediction stats
- `Config.to_dict()`: Includes temporal configuration fields
- `ConsciousAgent.get_indicator_properties()`: PP indicator tied to `temporal_enabled`; RPT temporal_integration reflects config
- `TemporalPerception.clear_history()`: Now resets statistics counters
- `TemporalUnderstanding.clear()`: Now resets statistics counters
- Version bumped from `1.0.0` to `1.5.0`

### Fixed
- `test_get_indicator_properties`: Updated to reflect PP=True (temporal integration)
- `test_indicator_properties_after_processing`: Updated for v1.5.0 changes

## [1.0.0rc2] - 2026-05-13

### Added
- Batch broadcast optimization in GlobalWorkspace
- Content cache for hot-broadcast reuse
- C2 sampling rate and TTL caching for monitoring performance
- Enhanced indicator properties with sub-property dicts (RPT/HOT/AST)
- `get_indicator_scores()` for numeric coverage percentages
- docs/INDICATORS.md — detailed indicator property reference

### Changed
- `get_indicator_properties()`: RPT/HOT/AST now return sub-property dicts
- QUICK_START.md updated with rc.2 indicator examples

## [1.0.0rc1] - 2026-05-13

### Notice
⚠️ **API Freeze**: From this release onward, no breaking changes will be made before v1.0.0.

### Added
- API stability commitment
- Semantic versioning guarantee

### Changed
- Version: beta.3 → release candidate.1

## [1.0.0b3] - 2026-05-13

### Added
- `generate_calibration_data()` method for meta-d' bootstrapping
- C2 monitoring: `performance_trend`, `learning_signal`, `attention_score` fields
- Trend analysis: `_analyze_trend()` for confidence trajectory
- Learning signal generation: `_generate_learning_signal()`

### Changed
- `assessment_min_samples`: 10 → 5 (lower threshold for meta-d')
- Test coverage: 91% → 93%
- Tests: 150 → 200
- agent.py coverage: 66% → 97%

### Fixed
- meta-d' evaluation now returns valid values (was 0.0)
- M-ratio calculation working

### Verified
- meta-d' = 1.0 ✅
- M-ratio = 0.22 ✅
- C2 monitoring enhanced ✅

## [1.0.0b2] - 2026-05-13

### Fixed
- **Confidence calculation**: Add default subscriber for GWT broadcast (fixes confidence=0.00 bug)
- **Memory type compatibility**: Map reflection→episodic in ClawMemBridge (fixes "Unknown memory type" warning)
- C0→C1 confidence propagation improved

### Changed
- Version bump: beta.1 → beta.2
- Integration test verified: confidence now 1.00 (was 0.00)

## [1.0.0b1] - 2026-05-13

### Changed
- Version bump: alpha.3 → beta.1
- Mark as public beta release

### Notes
- Core functionality complete and stable
- API frozen (no breaking changes before v1.0.0)
- Ready for public testing

## [1.0.0a3] - 2026-05-13
### Added
- Indicator properties test suite (RPT 5, HOT 6, AST 5 tests)
- Performance benchmarks (GWT/C0/meta-d'/end-to-end)
- Custom exceptions (ClawCogError, ConfigurationError, LayerError, WorkspaceError, AssessmentError)
- Subscriber Protocol type definition
- CLI test coverage
- Config validation and error handling

### Changed
- Coverage 80% → 91%
- Tests 84 → 114
- Type safety: replaced `Any` with concrete types
- README completely rewritten for v1.0.0 architecture
- docs/API.md: full API reference
- docs/ARCHITECTURE.md: complete architecture overview
- docs/QUICK_START.md: installation and usage guide

### Fixed
- pyproject.toml version sync with __init__.py

## [1.0.0a2] - 2026-05-12
### Added
- GlobalWorkspace weighted integration
- C0 multi-keyword pattern matching with regex auto-response triggers
- C1 memory retrieval via claw-mem bridge + Ego decision logic
- C2 MUSE competence assessment (coverage/novelty/risk/recommendation)
- meta-d' statistical significance test (permutation) + bootstrap CI
- Type-2 ROC AUC computation
- 26 new tests (total 84, coverage 80%)
### Fixed
- claw-mem bridge API (text → content)
- Legacy v0.1.0 package imports for migration
- C0 pattern matching now weighted multi-keyword scoring
### Changed
- Coverage 56% → 80%
- Tests 58 → 84

## [0.1.0] - 2026-05-09

### Added
- Initial project structure
- Core module architecture design
  - Self-awareness module
  - Reflective reasoning module
  - Goal-driven module
  - Boundary cognition module
- Integration with claw-mem and claw-rl
- Basic documentation structure

### Notes
- This is an alpha release for architecture validation
- Core functionality still under development
- API may change significantly before v1.0.0
