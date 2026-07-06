# claw-cog v5.4.0 迭代计划 - 任务类型检测增强

**规划时间**: 2026-06-11
**版本**: v5.4.0
**Author**: Friday
**协同项目**: claw-ctx v5.0.0

---

## 概述

claw-cog 在元认知架构中负责 **决策层面的元认知** (Decision-Level Metacognition)，即"我应该怎么做"。

v5.4.0 主要实现任务类型识别能力服务化，支持更智能的任务分发。

---

## v5.4.0 - 任务类型检测增强

**目标**: 将任务类型识别能力服务化，支持更智能的任务分发

**协同对象**: claw-ctx v5.0.0

---

### 功能列表

| 功能 | 说明 | 状态 |
|------|------|------|
| TaskTypeDetector | 任务类型识别服务化 | ⏳ |
| TaskContextAdapter | 任务上下文适配 | ⏳ |

---

### 详细设计

#### TaskTypeDetector

```typescript
interface TaskTypeDetector {
  // 检测任务类型
  detect(input: string): TaskType;
  
  // 带置信度的任务类型检测
  detectWithConfidence(input: string): { type: TaskType; confidence: number };
  
  // 批量检测
  detectBatch(inputs: string[]): TaskType[];
}

enum TaskType {
  CODE_GENERATION = "code_generation",
  CODE_REVIEW = "code_review",
  ANALYSIS = "analysis",
  PLANNING = "planning",
  DEBUGGING = "debugging",
  DOCUMENTATION = "documentation",
  QUESTION = "question",
  BUG_FIX = "bug_fix",
  REFACTORING = "refactoring",
  UNKNOWN = "unknown"
}
```

**实现要点**:
- 基于关键词匹配 + 模式识别
- 支持自定义任务类型扩展
- 提供置信度评分机制

---

#### TaskContextAdapter

```typescript
interface TaskContextAdapter {
  // 根据任务类型适配执行上下文
  adapt(taskType: TaskType, context: ExecutionContext): AdaptedContext;
  
  // 根据任务类型丰富上下文
  enrich(taskType: TaskType, memory: MemoryRecord[]): EnrichedContext;
  
  // 获取任务类型推荐
  getRecommendedActions(taskType: TaskType): Action[];
}

interface AdaptedContext {
  context: ExecutionContext;
  suggestions: string[];
  metadata: {
    complexity: number;
    estimatedDuration: number;
    requiredCapabilities: string[];
  };
}

interface EnrichedContext {
  context: ExecutionContext;
  relevantMemories: MemoryRecord[];
  contextHints: string[];
}
```

**实现要点**:
- 根据任务类型调整上下文参数
- 从记忆中检索相关内容
- 提供任务特定的建议

---

### 文件结构

```
src/
├── modules/
│   ├── task-type/
│   │   ├── index.ts
│   │   ├── detector.ts          # TaskTypeDetector 实现
│   │   ├── adapter.ts           # TaskContextAdapter 实现
│   │   ├── types.ts             # 类型定义
│   │   └── patterns.ts          # 任务类型模式
```

---

## 版本依赖

```
claw-cog v5.4.0
└── claw-ctx >= v5.0.0
```

---

## 验收标准

- [ ] TaskTypeDetector 能准确识别常见任务类型 (准确率 > 80%)
- [ ] TaskContextAdapter 能根据任务类型正确适配上下文
- [ ] 支持任务类型扩展
- [ ] 与 claw-ctx v5.0.0 集成正常
- [ ] npm run build 通过
- [ ] npm test 通过
- [ ] 单元测试覆盖 > 70%

---

## 更新日志

- 2026-06-11: Initial plan
- 2026-07-06: Extracted from ITERATION_PLAN_v5.4.0.md
