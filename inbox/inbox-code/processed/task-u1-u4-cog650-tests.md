# Tasks U1-U4: v6.5.0 Unit Tests

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Stage**: CODE
**SubStage**: unit-test
**Priority**: Medium
**PipelineId**: pipeline-20260811-cog650
**Project**: claw-cog
**Version**: v6.5.0

---

## U1: tests/ABEvaluator.test.ts

Test ABEvaluator: assignGroup randomness, recordResult, compare returns correct ABResult structure

## U2: tests/DecisionTracker.test.ts

Test DecisionTracker: record entry, getHistory limit, calculateQualityScore for mixed outcomes

## U3: tests/DashboardData.test.ts

Test generateDashboardData: returns valid JSON structure, includes strategyStats/abComparison/decisionQuality/weightEvolution

## U4: tests/strategy-v6.5.0-integration.test.ts

End-to-end: ABEvaluator assigns groups → DecisionTracker records → DashboardData exports valid JSON → SelfTuning still functional

## 输出要求

- All tests pass (`npm test`)
- tsc clean
- Write reply to inbox/inbox-results/
