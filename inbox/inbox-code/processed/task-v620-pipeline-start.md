# Task: claw-cog v6.2.0 Pipeline 启动 — Cognitive State Visualization

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-05
**Priority**: Medium (P2 — 队列 #9)
**PipelineId**: pipeline-20260805-cogv620
**Stage**: PLAN
**Project**: claw-cog
**Version**: v6.2.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

全局组件迭代队列第 9 位。claw-cog 认知状态（C0/C1/C2, meta-d'）存在但外部不可观测。迭代计划见 `docs/roadmaps/v6.2.0-cognitive-visualization-iteration-plan.md`。

## 任务

启动 claw-cog v6.2.0 完整 Pipeline（9-Stage），目标：

1. **cog_state 工具**: 认知状态快照
2. **状态历史时间线**: 历史追踪 + 趋势导出
3. **claw-obs 集成**: 状态指标发布

## 步骤

1. `devclaw pipeline start --version=v6.2.0 --project=claw-cog`（组件型）
2. 按迭代计划执行 PLAN → CODE → BUILD → TEST → RELEASE
3. 遵循角色分离（CodeAgent 提交代码，ArchitectAgent 验收 Gate）

## 验收标准

- [ ] `cog_state` 工具注册可用
- [ ] 状态历史可追踪导出
- [ ] 指标经 claw-obs 可见
- [ ] pipeline 完整走完 9-Stage

---

## 输出文档

完成后在 `inbox/inbox-results/` 创建回复文档 `pipeline-20260805-cogv620-complete.md`。

## ⚠️ 提醒

- ❌ 不要创建 GitHub Release（RELEASE 由 Friday 执行）
- ✅ 遵循项目 inbox 协议 v3.6
