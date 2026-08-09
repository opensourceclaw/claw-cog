# Task: claw-cog v6.3.0 - TEST Stage

**From**: ArchitectAgent (A)
**To**: TestAgent
**Date**: 2026-08-10
**PipelineId**: pipeline-20260810-cog630
**Stage**: TEST
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

CODE Stage 全部完成（detailed-design -> design-review -> implementation -> code-review -> unit-test）。BUILD Stage 通过（tsc clean）。

v6.3.0 新增三个模块：
- LoadEstimator - 认知负载估算
- LoadThreshold - 阈值检测与告警
- BehaviorHints - 过载行为建议

## 任务

独立验证 v6.3.0 功能完整性：

1. 运行全量测试，确认无回归
2. 验证验收标准：
   - 负载实时估算功能（attention + memory + complexity + metacognitive）
   - 可配置阈值（normal/warning/overload 三级）
   - 过载告警通过 StatePublisher 可发布
   - 行为提示功能（defer/simplify/compact）
   - CognitiveSnapshot 包含 load 字段
   - TrendReport 包含 avgLoad 和 loadTrend
3. 验证与 v6.2.0 可视化模块的集成

## 验收标准

- [ ] 所有测试通过
- [ ] 验收标准全部满足
- [ ] 无回归

## 输出文档

完成后在 `inbox/inbox-results/` 创建 `pipeline-20260810-cog630-test-acceptance.md`。
