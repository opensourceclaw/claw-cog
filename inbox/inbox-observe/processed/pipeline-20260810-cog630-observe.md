# Task: claw-cog v6.3.0 - OBSERVE Stage

**From**: ArchitectAgent (A)
**To**: ObserveAgent
**Date**: 2026-08-10
**PipelineId**: pipeline-20260810-cog630
**Stage**: OBSERVE
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

v6.3.0 OPERATE Stage 已通过。OBSERVE Stage 需要收集运行指标并生成反馈。

## 任务

1. 指标收集：确认 LoadEstimator 的 4 维度（attention/memory/complexity/metacognitive）均可输出
2. 趋势分析：验证 StateHistory 的 TrendReport 包含 avgLoad 和 loadTrend 字段
3. 告警验证：确认 LoadThreshold 的 AlertEvent 可通过 StatePublisher 传递
4. 行为提示验证：确认 BehaviorHints 在 warning/overload 级别生成正确的提示类型
5. 反馈报告：总结 v6.3.0 运行观察结果

## 验收标准

- [ ] 4 维负载指标均可采集
- [ ] TrendReport 包含 avgLoad + loadTrend
- [ ] AlertEvent 可通过 StatePublisher 传递
- [ ] BehaviorHints 在各负载级别行为正确
- [ ] 观察报告生成

## 输出文档

完成后在 `inbox/inbox-results/` 创建 `pipeline-20260810-cog630-observe-complete.md`。
