# Task: claw-cog v6.3.0 CODE Stage - Cognitive Load Monitoring

**From**: ArchitectAgent (A)
**To**: CodeAgent (B)
**Date**: 2026-08-10
**Priority**: Medium (P2)
**PipelineId**: pipeline-20260810-cog630
**Stage**: CODE
**SubStage**: detailed-design -> design-review -> implementation -> code-review -> unit-test
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

PLAN Stage 已完成（见 `inbox/inbox-plan/pipeline-20260810-cog630-plan.md`）。

v6.3.0 目标：实现实时认知负载监控，包含三个新模块：
1. **LoadEstimator** - 从 attention/memory pressure/task complexity 估算负载
2. **LoadThreshold** - 可配置阈值检测 + 告警触发
3. **BehaviorHints** - 过载行为建议（defer/simplify/compact）

同时修改现有模块集成负载信息：
- CognitiveSnapshot 新增 `load` 字段
- TrendReport 新增负载趋势
- cog_state tool 输出包含负载

## 任务

### SubStage 1: Detailed Design

基于 PLAN 文档，编写详细设计：
- 每个新模块的类定义、接口、方法签名
- 与现有模块的集成修改点
- 数据结构定义
- 放到 `inbox/inbox-code/design/pipeline-20260810-cog630.md`

### SubStage 2: Implementation

实现三个新模块 + 修改现有模块：
- `src/monitoring/load-estimator.ts` (NEW)
- `src/monitoring/load-threshold.ts` (NEW)
- `src/monitoring/behavior-hints.ts` (NEW)
- `src/visualization/state-snapshot.ts` (MODIFY: +load field)
- `src/visualization/state-history.ts` (MODIFY: +load trend in TrendReport)
- `src/tools/cog_state.ts` (MODIFY: +load output)
- `src/config/defaults.ts` (MODIFY: +threshold defaults)
- `src/index.ts` (MODIFY: +export monitoring modules)

### SubStage 3: Unit Test

新增测试文件：
- `tests/load-estimator.test.ts`
- `tests/load-threshold.test.ts`
- `tests/behavior-hints.test.ts`
- 修改现有测试确保 load 字段不破坏接口

## 关键约束

- ✅ 所有代码和文档 100% 英文
- ✅ 现有 20 个测试文件必须全部通过
- ✅ `npm run build` 必须通过
- ✅ 遵循 inbox 协议 v3.6
- ❌ 不要创建 GitHub Release
- ❌ 不要修改 `package.json` 版本号（ArchitectAgent 在 RELEASE Stage 更新）

## 参考文档

- PLAN 文档: `inbox/inbox-plan/pipeline-20260810-cog630-plan.md`
- 迭代计划: `docs/roadmaps/v6.3.0-load-monitoring-iteration-plan.md`
- v6.2.0 详细设计参考: `inbox/inbox-code/design/pipeline-20260809-cog620.md`

---

## 输出文档

完成后在 `inbox/inbox-results/` 创建回复文档 `pipeline-20260810-cog630-code-complete.md`，包含：
- 详细设计文档（或路径）
- 实现的模块列表
- 测试结果
- 发现的问题（如有）
