# claw-cog v5.5.0 迭代计划 - Reflection 增强

**规划时间**: 2026-06-11
**版本**: v5.5.0
**Author**: Friday
**协同项目**: claw-ctx v5.0.0

---

## 概述

claw-cog 在元认知架构中负责 **决策层面的元认知** (Decision-Level Metacognition)，即"我应该怎么做"。

v5.5.0 主要实现标准化的反思接口和反思历史存储，增强元认知能力。

---

## v5.5.0 - Reflection 增强

**目标**: 标准化反思接口，存储反思历史

**协同对象**: claw-ctx v5.0.0

---

### 功能列表

| 功能 | 说明 | 状态 |
|------|------|------|
| metacognitive_reflect API | 标准化反思接口 | ⏳ |
| ReflectionHistory | 反思历史存储 | ⏳ |

---

### 详细设计

#### metacognitive_reflect API

```typescript
interface MetacognitiveReflectAPI {
  // 异步反思
  reflect(input: ReflectInput): Promise<ReflectOutput>;
  
  // 同步反思
  reflectSync(input: ReflectInput): ReflectOutput;
  
  // 批量反思
  reflectBatch(inputs: ReflectInput[]): Promise<ReflectOutput[]>;
  
  // 获取反思建议
  getSuggestions(context: ExecutionContext): string[];
}

interface ReflectInput {
  context: ExecutionContext;
  taskType: TaskType;
  previousResult?: ActionResult;
  trigger?: ReflectTrigger;
}

enum ReflectTrigger {
  TASK_COMPLETE = "task_complete",
  TASK_FAILED = "task_failed",
  USER_FEEDBACK = "user_feedback",
  ANOMALY_DETECTED = "anomaly_detected",
  PERIODIC = "periodic"
}

interface ReflectOutput {
  insights: string[];
  recommendations: string[];
  confidence: number;
  metadata: ReflectMetadata;
}

interface ReflectMetadata {
  trigger: ReflectTrigger;
  duration: number;
  reflectionDepth: number;
}
```

**实现要点**:
- 基于任务类型选择反思策略
- 支持多种触发方式
- 返回结构化的反思结果

---

#### ReflectionHistory

```typescript
interface ReflectionHistory {
  // 存储反思记录
  store(reflection: ReflectionRecord): Promise<void>;
  
  // 批量存储
  storeBatch(reflections: ReflectionRecord[]): Promise<void>;
  
  // 根据 session 获取反思历史
  retrieve(sessionId: string): Promise<ReflectionRecord[]>;
  
  // 搜索反思记录
  search(query: string): Promise<ReflectionRecord[]>;
  
  // 获取反思统计
  getStats(): Promise<ReflectionStats>;
  
  // 清理过期记录
  cleanup(olderThanDays: number): Promise<number>;
}

interface ReflectionRecord {
  id: string;
  sessionId: string;
  timestamp: number;
  input: ReflectInput;
  output: ReflectOutput;
  tags: string[];
  taskType: TaskType;
}

interface ReflectionStats {
  totalReflections: number;
  byTaskType: Record<TaskType, number>;
  byTrigger: Record<ReflectTrigger, number>;
  averageConfidence: number;
}
```

**实现要点**:
- 支持按 session 检索
- 支持全文搜索
- 自动过期清理
- 提供统计接口

---

### 文件结构

```
src/
├── modules/
│   ├── reflection/
│   │   ├── index.ts
│   │   ├── api.ts              # metacognitive_reflect API
│   │   ├── history.ts          # ReflectionHistory 实现
│   │   ├── types.ts            # 类型定义
│   │   ├── triggers.ts         # 触发器
│   │   └── strategies/         # 反思策略
│   │       ├── base.ts
│   │       ├── task-complete.ts
│   │       ├── task-failed.ts
│   │       └── periodic.ts
```

---

## 版本依赖

```
claw-cog v5.5.0
└── claw-ctx >= v5.0.0
```

---

## 验收标准

- [ ] metacognitive_reflect API 标准化并可调用
- [ ] ReflectionHistory 正确存储和检索
- [ ] 支持多种反思触发方式
- [ ] 支持按 session 和关键词搜索
- [ ] 与 claw-ctx v5.0.0 集成正常
- [ ] npm run build 通过
- [ ] npm test 通过
- [ ] 单元测试覆盖 > 70%

---

## 更新日志

- 2026-06-11: Initial plan
- 2026-07-06: Extracted from v5.4.0 combined plan
