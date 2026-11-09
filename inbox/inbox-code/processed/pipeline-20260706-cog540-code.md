# Task: claw-cog v5.4.0 开发任务

**From**: Friday (Plan Agent)
**To**: Jarvis (Code Agent)
**Date**: 2026-07-06
**Priority**: High
**Stage**: code
**PipelineId**: pipeline-20260706-cog540
**Project**: claw-cog
**Version**: v5.4.0

---

## 背景

**项目**: claw-cog (AI Consciousness Component)
**当前版本**: v5.8.0
**目标版本**: v5.4.0
**项目位置**: `/Users/petercheng/workspace/osprojects/claw-cog/`

**迭代目标**: 实现任务类型检测增强功能

---

## 开发范围

### 1. TaskTypeDetector 模块

**文件**: `src/modules/task-type/detector.ts`

```typescript
// 需要实现的功能
interface TaskTypeDetector {
  detect(input: string): TaskType;
  detectWithConfidence(input: string): { type: TaskType; confidence: number };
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
- 支持 10+ 种任务类型
- 准确率目标 > 80%
- 支持置信度检测

### 2. TaskContextAdapter 模块

**文件**: `src/modules/task-type/adapter.ts`

```typescript
interface TaskContextAdapter {
  adapt(taskType: TaskType, context: ExecutionContext): AdaptedContext;
  enrich(taskType: TaskType, memory: MemoryRecord[]): EnrichedContext;
  getRecommendedActions(taskType: TaskType): Action[];
}
```

### 3. 类型定义

**文件**: `src/modules/task-type/types.ts`

### 4. 任务类型模式

**文件**: `src/modules/task-type/patterns.ts`

---

## 文件结构

```
src/modules/task-type/
├── index.ts
├── detector.ts       # TaskTypeDetector 实现
├── adapter.ts        # TaskContextAdapter 实现
├── types.ts         # 类型定义
└── patterns.ts      # 任务类型模式
```

---

## 验收标准

- [ ] TaskTypeDetector.detect() 正确识别 10+ 种任务类型
- [ ] TaskTypeDetector.detectWithConfidence() 返回置信度
- [ ] TaskContextAdapter.adapt() 正确适配上下文
- [ ] TaskContextAdapter.getRecommendedActions() 返回推荐动作
- [ ] npm run build 通过
- [ ] npm test 通过 (≥154 tests)
- [ ] 单元测试覆盖 > 70%

---

## 版本更新

更新 `package.json` 版本: `5.8.0` → `5.4.0`

---

## ⚠️ 重要提醒

- ❌ **不要创建 GitHub Release**
- ✅ 只需提交代码到本地分支

---

## 相关文档

- `/Users/petercheng/workspace/osprojects/claw-cog/docs/roadmaps/ITERATION_PLAN_v5.4.0.md`
