# Task: claw-cog v6.3.0 Pipeline 启动 - Cognitive Load Monitoring

**From**: ArchitectAgent (A)
**To**: CodeAgent (B)
**Date**: 2026-08-10
**Priority**: Medium (P2)
**PipelineId**: pipeline-20260810-cog630
**Stage**: PLAN
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

claw-cog v6.2.0 已完成认知状态可视化。当前认知负载未被实时监控，无法在负载过高时发出告警或调整行为策略。v6.3.0 需要实现实时认知负载监控。

迭代计划见 `docs/roadmaps/v6.3.0-load-monitoring-iteration-plan.md`。

## 任务

启动 claw-cog v6.3.0 完整 Pipeline（9-Stage），目标：

### 1. Load Estimation（负载估算）
- 从 attention、memory pressure、task complexity 估算认知负载
- 持续负载追踪

### 2. Load Thresholds & Alerts（阈值与告警）
- 可配置阈值（normal / warning / overload）
- 通过 claw-obs 发布告警

### 3. Load-Aware Behavior Hints（负载感知行为提示）
- 负载过高时的行为建议（defer、simplify、compact）
- 与 claw-ctx compaction 集成

## 步骤

1. 执行 PLAN Stage：基于迭代计划编写正式 PLAN 文档
2. 按迭代计划执行 PLAN -> CODE -> BUILD -> TEST -> RELEASE
3. 遵循角色分离（CodeAgent 提交代码，ArchitectAgent 验收 Gate）
4. 遵循 SubStage 硬中断点（detailed-design -> design-review -> implementation -> code-review -> unit-test）

## 验收标准

- [ ] 认知负载实时监控
- [ ] 过载时通过 claw-obs 发出告警
- [ ] 行为提示功能可用
- [ ] Unit tests pass（357+ files）
- [ ] `npm run build` succeeds
- [ ] pipeline 完整走完 9-Stage

## 版本更新

`package.json`: 6.2.0 -> 6.3.0 + CHANGELOG entry

---

## 输出文档

完成后在 `inbox/inbox-results/` 创建回复文档 `pipeline-20260810-cog630-complete.md`。

## ⚠️ 提醒

- ❌ 不要创建 GitHub Release（RELEASE 由 ArchitectAgent 执行）
- ✅ 遵循项目 inbox 协议 v3.6
- ✅ 任务文件使用 `inbox-results/`（非 `inbox-friday/`）
