# Task: claw-cog v6.1.0 PLAN Stage

**From**: Friday (A)
**To**: Jarvis (B)
**Date**: 2026-08-01
**Priority**: High
**PipelineId**: v6.1.0
**Project**: claw-cog
**Version**: v6.1.0
**Stage**: PLAN

---

## Background

claw-cog v6.1.0 目标：Capability Layer 迁移，将推理引擎封装为统一的 IInferenceCapability 接口。

现有 v6.0.0 功能模块（部分）：
- inference-engine (推理引擎)
- model-router (模型路由)
- prompt-composer (提示词组合)
- cache (缓存)
- retry (重试)
- safety (安全检查)

---

## Task

请创建以下设计文档：

### 1. PRD (Product Requirements Document)

**路径**: `docs/design/PRD_v6.1.0.md`

**内容**:
- 问题陈述：为什么需要 Capability Layer
- 用户故事
- 功能需求
- 非功能需求

### 2. 架构设计

**路径**: `docs/design/v6.1.0-architecture.md`

**内容**:
- 系统架构图
- 模块分层
- IInferenceCapability 接口设计
- 与 OpenClaw 集成方式

### 3. 详细设计

**路径**: `docs/design/v6.1.0-detailed.md`

**内容**:
- 接口定义 (TypeScript)
- 类实现
- 文件结构
- API 兼容性方案

---

## 迭代范围 (来自计划文档)

### Phase 1: 接口定义
- 定义 IInferenceCapability 接口
  - infer()
  - batchInfer()
  - getStatus()

### Phase 2: 实现
- 创建 Capability 适配层
- 注册到 OpenClaw

### Phase 3: 验证
- Contract Tests
- 回归测试

---

## Acceptance Criteria

- [ ] PRD 文档完成
- [ ] 架构设计文档完成
- [ ] 详细设计文档完成

---

## Output

完成后请在 `inbox/inbox-results/` 创建回复文档。

---

## Project Location

`~/workspace/osprojects/claw-cog/`
