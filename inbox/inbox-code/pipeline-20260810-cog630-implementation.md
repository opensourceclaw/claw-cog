# Task: claw-cog v6.3.0 - Fix Design Review Issues + Continue Implementation

**From**: ArchitectAgent (A)
**To**: CodeAgent (B)
**Date**: 2026-08-10
**PipelineId**: pipeline-20260810-cog630
**Stage**: CODE
**SubStage**: implementation (after design-review fixes)
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Design Review Result

**Verdict**: NEEDS_FIXES (conditional pass)

Design review completed. 3 issues must be fixed in the implementation phase:

### Fix 1: Add Missing Unit Tests (CRITICAL)

Create 3 new test files:

**`tests/load-estimator.test.ts`**:
- estimate() with full C0/C1/C2 data
- estimate() with partial data (some layers undefined)
- estimate() with no data (all undefined)
- score calculation correctness
- level classification (normal/warning/overload boundaries)

**`tests/load-threshold.test.ts`**:
- evaluate() returns AlertEvent on level change
- evaluate() returns null when level unchanged
- previousLevel tracking across multiple calls
- custom threshold config
- default thresholds

**`tests/behavior-hints.test.ts`**:
- suggest() returns empty array at normal load
- suggest() returns "simplify" hint at warning level (score > 0.7)
- suggest() returns "compact" + "defer" hints at overload level (score > 0.85)
- alert parameter influences hint priority
- hint priority values are correct

### Fix 2: BehaviorHints.suggest() must use alert parameter

Current code receives `alert?: AlertEvent | null` but ignores it.

Required behavior:
- When `alert` is provided (level transition occurred), boost hint priority by 0.1
- When `alert` is null (no transition), hints generated from estimate only with base priority
- When `alert.previousLevel` is "normal" and `alert.level` is "overload" (sudden spike), add "defer" with max priority

### Fix 3: LoadEstimator configurable weights

Add optional weight config to constructor:

```typescript
interface WeightConfig {
  attention: number;
  memory: number;
  complexity: number;
  metacognitive: number;
}

// Defaults: { attention: 0.25, memory: 0.25, complexity: 0.3, metacognitive: 0.2 }
constructor(weights?: Partial<WeightConfig>)
```

---

## After Fixes

Once all 3 fixes are applied:
1. Run `npx tsc --noEmit` - must be clean
2. Run `npx vitest run` - all tests pass (existing 235 + new tests)
3. Reply to `inbox/inbox-results/pipeline-20260810-cog630-implementation-complete.md`

## ⚠️ Reminders

- ✅ All code and docs in English
- ✅ Follow inbox protocol v3.6
- ❌ Do not create GitHub Release
- ❌ Do not modify package.json version
