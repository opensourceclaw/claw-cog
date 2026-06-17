# claw-cog v5.x + v6.x 迭代计划 - 元认知协同

**规划时间**: 2026-06-11
**版本范围**: v5.x - v6.x
**Author**: Friday
**协同项目**: claw-ctx, claw-rl, claw-rsi

---

## 概述

claw-cog 在元认知架构中负责 **决策层面的元认知** (Decision-Level Metacognition)，即"我应该怎么做"。

配合 claw-ctx 的 MCE (Meta Context Engineering)，形成完整的元认知协同。

---

## v5.x 迭代计划

### v5.4.0 - 任务类型检测增强

**协同对象**: claw-ctx v5.0.0

| 功能 | 说明 | 状态 |
|------|------|------|
| TaskTypeDetector | 任务类型识别服务化 | ⏳ |
| TaskContextAdapter | 任务上下文适配 | ⏳ |

### v5.5.0 - Reflection 增强

**协同对象**: claw-ctx v5.0.0

| 功能 | 说明 | 状态 |
|------|------|------|
| metacognitive_reflect API | 标准化反思接口 | ⏳ |
| ReflectionHistory | 反思历史存储 | ⏳ |

---

## v6.x 迭代计划

### v6.0.0 - MCE 集成

**协同对象**: claw-ctx v6.0.0 (MCE)

| 功能 | 说明 | 状态 |
|------|------|------|
| MCEReflection | 元上下文工程反思 | ⏳ |
| ContextArtifactManager | 上下文工件管理 | ⏳ |
| SkillEvolution | CE skills 演化 | ⏳ |

### v6.1.0 - Goal Alignment

**协同对象**: claw-ctx v7.0.0 (Intent Engineering)

| 功能 | 说明 | 状态 |
|------|------|------|
| GoalAlignValidator | 目标对齐验证 | ⏳ |
| ValueDrivenDecision | 价值驱动决策 | ⏳ |

---

## 元认知协同架构

```
claw-cog v6.x
    │
    ├── TaskTypeDetector ──→ claw-ctx v5.0.0 (AdaptiveInjector)
    │
    ├── metacognitive_reflect ──→ claw-ctx v5.0.0 (ContextPredictor)
    │
    ├── MCE Integration ──→ claw-ctx v6.0.0 (MetaAgent)
    │         │
    │         └──→ claw-rl (Meta-Learning)
    │         └──→ claw-rsi (Pattern Evolution)
    │
    └── GoalAlignValidator ──→ claw-ctx v7.0.0 (IntentEncoder)
              │
              └──→ claw-gov (Value Hierarchy)
```

---

## 版本依赖

```
claw-cog v5.x → v6.x
├── v5.4.0: claw-ctx >= v5.0.0
├── v5.5.0: claw-ctx >= v5.0.0
├── v6.0.0: claw-ctx >= v6.0.0, claw-rl >= v6.0.0, claw-rsi >= v5.0.0
└── v6.1.0: claw-ctx >= v7.0.0, claw-gov >= v7.0.0
```

---

## 更新日志

- 2026-06-11: Initial metacognition coordination plan