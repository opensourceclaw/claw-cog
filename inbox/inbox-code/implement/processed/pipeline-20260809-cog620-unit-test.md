# Task: claw-cog v6.2.0 - Unit Test (CODE Stage SubStage: unit-test)

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Date**: 2026-08-09
**Priority**: High
**PipelineId**: pipeline-20260809-cog620
**Version**: v6.2.0
**Stage**: CODE (unit-test SubStage)
**SubStage**: unit-test
**AllowedExecutor**: CodeAgent
**RequiresGate**: code-review-gate (PASSED)
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Background

Implementation has passed code-review. The 4 new test files (16 tests) were included in the implementation delivery and all pass. However, per 9-Stage Pipeline enforcement, unit-test is a mandatory SubStage that requires formal delivery.

Your task is to review, harden, and formally deliver the unit test suite for v6.2.0.

## Current Test State

| Metric | Value |
|--------|-------|
| Existing tests | 214 |
| New tests (implementation) | 16 |
| Total | 230 (all passing) |
| New test files | 4 |

## Task: Review & Harden Unit Tests

### 1. Review Existing 4 Test Files

Verify they adequately cover:

#### `tests/state-snapshot.test.ts` (4 tests)
- [x] Empty snapshot when no process() called
- [x] Captures real data after process()
- [x] Immutable copies (no shared array references)
- [x] Determines C2 when efficiency > 0.5

**Check**: Is the C2 level test actually asserting C2? Currently only asserts `toContain(["C0","C1","C2"])` - should assert the actual level when efficiency is high enough.

#### `tests/state-history.test.ts` (5 tests)
- [x] Records and queries
- [x] Query with time filter
- [x] exportTrend with data
- [x] exportTrend empty returns zeros
- [x] Prune removes old records

**Check**: Is maxSize pruning tested? Currently only maxAgeMs. Add test for maxSize overflow.

#### `tests/state-publisher.test.ts` (4 tests)
- [x] Subscribe/unsubscribe
- [x] Publish to multiple
- [x] One failing subscriber doesn't block others
- [x] subscriberCount

**Check**: Is unsubscribe of non-existent id tested? Is re-subscribe (overwrite) tested?

#### `tests/cog_state.test.ts` (3 tests)
- [x] Returns snapshot with timestamp
- [x] Records to history
- [x] Publishes to subscribers

**Check**: Is empty snapshot (no process() yet) scenario tested through the tool?

### 2. Add Missing Test Cases

Based on the gaps identified above, add tests to strengthen coverage:

| Test File | Gap | Test to Add |
|-----------|-----|-------------|
| `state-snapshot.test.ts` | Level assertion | Assert actual consciousnessLevel when metaD efficiency is high |
| `state-history.test.ts` | maxSize prune | Test that records are trimmed when exceeding maxSize config |
| `state-publisher.test.ts` | Non-existent unsubscribe | Unsubscribe unknown id is a no-op |
| `state-publisher.test.ts` | Re-subscribe overwrite | Subscribing same id twice replaces callback |
| `cog_state.test.ts` | Empty snapshot | Tool returns valid output when agent hasn't processed yet |

### 3. Run Full Suite

After hardening, run:
```bash
npx vitest run
npx tsc --noEmit
```

Confirm all tests pass and build is clean.

---

## Acceptance Criteria

- [ ] All existing 230 tests still pass
- [ ] New hardening tests added and passing
- [ ] `npx tsc --noEmit` clean
- [ ] No flaky tests (run twice to confirm)
- [ ] Test coverage not decreased for new modules

---

## Output

Write results to:
`inbox/inbox-results/pipeline-20260809-cog620-unit-test-complete.md`

Include:
- Test count before and after
- List of added test cases
- Full suite run output
- tsc output
- Any issues found

---

## Project Location

`~/workspace/osprojects/claw-cog/`
