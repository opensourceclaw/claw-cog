# Design Review: claw-cog v6.3.0 - Cognitive Load Monitoring

**From**: ArchitectAgent
**Date**: 2026-08-10
**PipelineId**: pipeline-20260810-cog630
**SubStage**: design-review
**Verdict**: NEEDS_FIXES

---

## Summary

Three new modules (LoadEstimator, LoadThreshold, BehaviorHints) are well-structured and integrate cleanly with v6.2.0 visualization. Build and 235 existing tests pass. However, 3 issues must be fixed before implementation can proceed.

---

## Issues

### Issue 1: Missing Unit Tests (CRITICAL)

Task requires 3 new test files. None exist:
- `tests/load-estimator.test.ts` - missing
- `tests/load-threshold.test.ts` - missing
- `tests/behavior-hints.test.ts` - missing

**Acceptance criteria**: "All existing 20 test files pass + new tests (target 30+ files)"

**Fix**: Add the 3 test files with coverage for:
- LoadEstimator: estimate with full/partial/empty layer data, score calculation, level classification
- LoadThreshold: threshold crossing, AlertEvent generation, previousLevel tracking, custom config
- BehaviorHints: hint generation at different load levels, hint types, priority values

### Issue 2: BehaviorHints.suggest() ignores alert parameter

```typescript
suggest(estimate: LoadEstimate, alert?: AlertEvent | null): BehaviorHint[]
```

`alert` is received but never used. It should influence behavior:
- When alert indicates level transition (e.g., normal -> warning), adjust hint priority
- When alert is null (no level change), hints can still be generated but with lower priority

**Fix**: Use `alert` to modulate hint urgency or add transition-specific hints.

### Issue 3: LoadEstimator weights are hardcoded

Weights `{ attention: 0.25, memory: 0.25, complexity: 0.3, metacognitive: 0.2 }` are hardcoded in `estimate()`. No way to configure them.

PLAN states "Configurable thresholds" - the thresholds are configurable in LoadThreshold, but the estimator weights are not.

**Fix**: Accept optional weight config in constructor, with same defaults.

---

## Passed Items

- ✅ Module structure and file layout matches PLAN
- ✅ Type definitions (LoadEstimate, AlertEvent, BehaviorHint) are clean
- ✅ CognitiveSnapshot.load is optional - no breaking change
- ✅ TrendReport load trend calculation is correct
- ✅ cog_state tool integration works
- ✅ index.ts exports all new modules
- ✅ Build: clean
- ✅ Tests: 235 passed, 0 regressions

---

## Next Steps

CodeAgent to fix the 3 issues above, then proceed to code-review.

**After fixes, reply to `inbox/inbox-results/pipeline-20260810-cog630-code-fixes.md`**
