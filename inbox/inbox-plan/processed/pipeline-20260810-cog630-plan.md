# PLAN Stage: claw-cog v6.3.0 - Cognitive Load Monitoring

**Pipeline**: pipeline-20260810-cog630
**Version**: v6.3.0
**Date**: 2026-08-10
**Author**: ArchitectAgent
**Stage**: PLAN
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 1. Problem Statement

claw-cog v6.2.0 实现了认知状态可视化（StateSnapshot / StateHistory / StatePublisher），外部可以查询和追踪认知状态。但当前系统**无法感知自身的认知负载**：

1. **无负载估算**：C0/C1/C2 各层在处理时消耗的计算资源（注意力强度、工作记忆压力、任务复杂度）没有被综合评估，系统不知道自己"有多忙"
2. **无过载告警**：当认知负载持续处于高位时，没有阈值检测和告警机制，无法通知外部系统（claw-obs）或触发降级策略
3. **无负载感知行为调整**：系统在过载时不会自动建议降级行为（defer、simplify、compact），缺乏与 claw-ctx 压缩提示的集成

本质上，v6.2.0 让认知状态"可见"，v6.3.0 要让认知负载"可控"。

## 2. User Stories

### US-1: Real-Time Load Estimation
As a system operator, I want the cognitive system to continuously estimate its load level from attention activation, working memory pressure, and task complexity, so that I can know whether the system is under normal or overloaded conditions.

### US-2: Configurable Thresholds & Alerts
As a system architect, I want to configure load thresholds (normal / warning / overload) and have alerts emitted to claw-obs when load crosses thresholds, so that external monitoring systems can react proactively.

### US-3: Load-Aware Behavior Hints
As a developer, I want the system to suggest behavior adjustments when overloaded (defer non-critical tasks, simplify output, compact context), so that the system can gracefully degrade instead of failing silently.

### US-4: Load History & Trend
As a developer, I want cognitive load history tracked alongside state history (v6.2.0), so that I can correlate load spikes with state transitions and task outcomes.

## 3. Acceptance Criteria

- [ ] 认知负载实时估算，综合 attention + memory pressure + task complexity
- [ ] 可配置阈值（normal / warning / overload 三级）
- [ ] 负载超阈值时通过 StatePublisher 发布告警
- [ ] 过载时生成行为提示（defer / simplify / compact）
- [ ] 行为提示可与 claw-ctx compaction 集成
- [ ] 负载历史可追踪，与 StateHistory 协同
- [ ] 所有现有 20 个测试文件通过 + 新增测试（目标 30+ 文件）
- [ ] `npm run build` succeeds
- [ ] CHANGELOG updated
- [ ] 9-Stage Pipeline 完整执行

## 4. Architecture Design (High-Level)

### Component Overview

```
claw-cog v6.3.0
├── src/
│   ├── monitoring/              # NEW: Cognitive load monitoring
│   │   ├── load-estimator.ts     # NEW: Estimate load from multiple signals
│   │   ├── load-threshold.ts     # NEW: Threshold config + alert detection
│   │   └── behavior-hints.ts     # NEW: Load-aware behavior suggestions
│   ├── visualization/
│   │   ├── state-snapshot.ts     # MODIFY: + load field in CognitiveSnapshot
│   │   ├── state-history.ts      # MODIFY: + load trend in TrendReport
│   │   └── state-publisher.ts    # READ-ONLY: reuse for alert publishing
│   ├── tools/
│   │   └── cog_state.ts          # MODIFY: include load info in output
│   ├── config/
│   │   └── defaults.ts           # MODIFY: + load threshold defaults
│   └── index.ts                  # MODIFY: export new monitoring modules
├── tests/
│   ├── load-estimator.test.ts    # NEW
│   ├── load-threshold.test.ts    # NEW
│   ├── behavior-hints.test.ts    # NEW
│   └── ... existing tests (ensure no regression)
```

### Component Responsibilities

| Component | Responsibility | Input | Output |
|-----------|---------------|-------|--------|
| LoadEstimator | 综合多维度信号估算认知负载 | C0 activation, C1 relevance/confidence, C2 metacogConfidence, workspace broadcastCount, task type | LoadEstimate (level, score, breakdown) |
| LoadThreshold | 阈值检测与告警触发 | LoadEstimate | AlertEvent (when threshold crossed) |
| BehaviorHints | 过载行为建议生成 | LoadEstimate, AlertEvent | BehaviorHint (defer / simplify / compact) |

### Data Flow

```
C0/C1/C2 Layers + GlobalWorkspace + TaskType
  -> LoadEstimator.estimate()
  -> LoadEstimate (level: normal/warning/overload, score: 0-1, breakdown)
  -> LoadThreshold.evaluate()
  -> AlertEvent (if threshold crossed)
  -> StatePublisher.publish() (alert to external subscribers)
  -> BehaviorHints.suggest()
  -> BehaviorHint (defer / simplify / compact)

Integration with v6.2.0:
  LoadEstimate -> StateSnapshot (adds load field to CognitiveSnapshot)
  LoadEstimate trend -> StateHistory (tracked alongside state transitions)
```

### Integration Points

| Component | Change Type | Details |
|-----------|-------------|---------|
| CognitiveSnapshot | MODIFY | 新增 `load` 字段（level, score） |
| TrendReport | MODIFY | 新增 `avgLoadScore` 和 `loadDistribution` |
| cog_state tool | MODIFY | 输出中包含负载信息 |
| defaults.ts | MODIFY | 新增负载阈值默认配置 |
| StatePublisher | READ-ONLY | 复用现有发布机制传递告警 |
| StateHistory | READ-ONLY | 复用历史追踪记录负载趋势 |

### Relationship to Existing Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    C2 Metacognitive                     │
│              (metacogConfidence, shouldProceed)          │
├─────────────────────────────────────────────────────────┤
│                    C1 Conscious Access                   │
│                (relevance, confidence)                   │
├─────────────────────────────────────────────────────────┤
│                    C0 Unconscious                         │
│                (activation, patterns)                    │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
              ┌────────────────────────┐
              │   LoadEstimator (NEW)   │
              │  attention + memory +   │
              │    task complexity      │
              └───────────┬────────────┘
                          │
              ┌───────────▼────────────┐
              │  LoadThreshold (NEW)    │
              │  normal/warning/overload │
              └───────────┬────────────┘
                          │
              ┌───────────▼────────────┐
              │  BehaviorHints (NEW)    │
              │  defer/simplify/compact │
              └────────────────────────┘
```

## 5. Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| 负载估算公式不够准确 | 误报/漏报 | 先用简单加权平均，后续通过 RSI 迭代优化 |
| 负载监控增加性能开销 | 延迟 | 估算只读取现有状态，无额外计算路径 |
| claw-ctx 可能不存在 | 集成失败 | BehaviorHints 输出建议，不硬依赖 claw-ctx |
| 现有 20 个测试回归 | 稳定性 | CognitiveSnapshot 新增字段为可选，不破坏现有接口 |

## 6. Version Update

`package.json`: 6.2.0 -> 6.3.0

## 7. Pipeline Plan (9-Stage)

| Stage | SubStages | Owner | Task |
|-------|----------|-------|------|
| PLAN | requirements, architecture, version-planning | ArchitectAgent | This document |
| CODE | detailed-design, design-review, implementation, code-review, unit-test | CodeAgent / ArchitectAgent | 3 new modules + snapshot/history/tool modifications |
| BUILD | build-compile | ArchitectAgent | tsc |
| TEST | testing, acceptance | TestAgent | 独立验证 |
| RELEASE | release, git-commit, release-approval | ArchitectAgent + Peter | Commit + approval |
| DEPLOY | deploy | ArchitectAgent | npm link + smoke test |
| OPERATE | operate, health-check | ArchitectAgent | Run cog_state, verify load monitoring |
| OBSERVE | observe, metrics-collection, feedback | ArchitectAgent | Check load trends, alert behavior |
| GOVERN | govern, rsi-trigger, audit | ArchitectAgent | Audit load monitoring results |

## Gate Checklist

- [x] plan-approval-gate: This document
- [x] requirements-review-gate: Problem Statement + User Stories + Acceptance Criteria
- [x] architecture-review-gate: Component Responsibilities + Data Flow + Risk Assessment
