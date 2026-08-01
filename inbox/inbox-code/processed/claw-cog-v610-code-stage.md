# Task: claw-cog v6.1.0 CODE Stage

**From**: Friday (A)
**To**: Jarvis (B)
**Date**: 2026-08-01
**Priority**: High
**PipelineId**: v6.1.0
**Project**: claw-cog
**Version**: v6.1.0
**Stage**: CODE
**SubStage**: implementation

---

## Background

claw-cog v6.1.0 目标：实现 Capability Layer，将推理引擎封装为统一的 IInferenceCapability 接口。

PLAN Stage 已完成：
- PRD: `docs/design/PRD_v6.1.0.md`
- 架构设计: `docs/design/v6.1.0-architecture.md`
- 详细设计: `docs/design/v6.1.0-detailed.md`

Design Review Gate 已通过。

---

## Development Scope

### Sprint 1: Interface + Implementation

| Task | File | Description |
|------|------|-------------|
| T1 | `src/capability/IInferenceCapability.ts` | IInferenceCapability 接口 |
| T2 | `src/capability/InferenceCapabilityAdapter.ts` | 适配器实现 |
| T3 | `src/index.ts` | 添加 Capability 导出 |

### Sprint 2: Tests

| Task | File | Description |
|------|------|-------------|
| T4 | `tests/capability/inference-capability.test.ts` | 单元测试 |
| T5 | `tests/capability/contract.test.ts` | 契约测试 |

### Sprint 3: Integration

| Task | Description |
|------|-------------|
| T6 | 更新 `package.json` → 6.1.0 |
| T7 | 更新 `CHANGELOG.md` |

---

## IInferenceCapability 接口

| 方法 | 功能 |
|------|------|
| infer | 单次推理 |
| batchInfer | 批量推理 |
| getStatus | 引擎状态 |

---

## Acceptance Criteria

- [ ] `npm run build` 通过
- [ ] `npm test` 全部通过
- [ ] 所有 7 个开发任务完成
- [ ] CHANGELOG.md 更新
- [ ] 向后兼容：无 Breaking Change

---

## Output

完成后请在 `inbox/inbox-results/` 创建回复文档。

---

## Project Location

`~/workspace/osprojects/claw-cog/`
