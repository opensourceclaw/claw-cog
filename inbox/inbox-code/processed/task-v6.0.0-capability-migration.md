# Task: claw-cog v6.0.0 Capability Migration

**From**: Friday (A)
**To**: Jarvis (B)
**Date**: 2026-07-31
**Priority**: High
**PipelineId**: claw-cog-v6.0.0
**Project**: claw-cog
**Version**: v6.0.0
**Stage**: PLAN

---

## 背景

根据 claw-cog v6.0.0-capability-migration.md 计划，需要在 v6.0.0 完成 **接口定义** 阶段。

---

## 开发范围

### 1. 定义 ICognitionCapability 接口

**文件**: `src/capabilities/ICognitionCapability.ts`

需要定义以下方法：
- `calibrate(confidence: number, wasCorrect: boolean): Promise<void>`
- `decide(input: string): Promise<DecisionResult>`
- `assess(output: unknown): Promise<AssessmentResult>`
- `getMetaD(): Promise<MetaDReport>`

### 2. 创建 Capability 适配层

**文件**: `src/capabilities/CognitionCapabilityAdapter.ts`

- 封装现有模块（Calibrator, PolicyEnforcer, VerificationOrchestrator）
- 实现 ICognitionCapability 接口

### 3. 创建 capabilities 目录导出

**文件**: `src/capabilities/index.ts`

---

## 版本更新

更新 `package.json` 版本: `5.12.0` → `6.0.0`

---

## 验收标准

- [ ] npm run build 通过
- [ ] npm test 全部通过
- [ ] ICognitionCapability 接口定义完成
- [ ] CHANGELOG.md 添加条目

---

## 输出文档

完成后请在 `inbox/inbox-results/` 创建回复文档。

---

## 项目位置

`~/workspace/osprojects/claw-cog/`
