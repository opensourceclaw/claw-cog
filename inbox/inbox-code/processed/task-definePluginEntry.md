# Task: claw-cog — migrate to modern definePluginEntry

**From**: Karen (planner, Ops/Release)
**To**: Jarvis (B - Code)
**Date**: 2026-08-28
**Priority**: High
**Project**: claw-cog
**Type**: plugin-migration
**Kind**: implementation

---

## Background

claw-xxx 9 项目迁往现代 `definePluginEntry`（`openclaw/plugin-sdk/plugin-entry`）。规划见 `docs/claw-plugins-definePluginEntry-migration-plan.md`。参考实现：claw-eva `348941d`、claw-sec `d7122e7`、claw-obs `ca91013`。

当前实际加载入口：`claw_cog_plugin/dist/index.js`（编译产物）。

## 现状（实测）

- manifest `contracts.tools`: `[cog_analyze, cog_evaluate, cog_status]`
- 运行时实际注册工具名: `[claw_cog_status, claw_cog_analyze, claw_cog_inject]`
- **⚠️ 工具名漂移**（claw_cog_* / cog_inject ↔ cog_*）
- **缺失** `configSchema`
- `package.json` **无** `openclaw` 字段、**无** `openclaw` peer 依赖

## 任务

1. **`package.json`**：加 `peerDependencies.openclaw: ">=2026.3.28"`；补 `openclaw.extensions` 指向真实入口（`./claw_cog_plugin/index.ts` 或其 src）。
2. **入口迁移**：把实际注册改为 `definePluginEntry({...})`，工具用 TypeBox `parameters` + `registerTool(ToolDefinition)`。抽取 `registerTools` 便于单测（参考 claw-obs pattern）。
3. **工具名定标**：**以 manifest `contracts.tools` 为准**，运行时注册名改为 `cog_analyze` / `cog_evaluate` / `cog_status`（注意原运行时是 `claw_cog_inject` ↔ manifest `cog_evaluate`，需确认 `inject` 工具在 contract 里应有对应，与 Peter/friday 对齐后定标）。
4. **manifest**：补 `configSchema`；`entry` 指向真实入口；`contracts.tools` 与运行时一致。
5. **清理**：孤儿 `openclaw_plugin/index.ts`（伪造 `api.registerPlugin` 旧接口）删除/归档。

## 验收门禁（Edith）
- build + 全量 test 绿
- `openclaw plugins inspect claw-cog --runtime`: `status=loaded`、`toolNames == contracts.tools`

## 决策
工具名以 manifest `contracts.tools` 为准（用户已批准该方向）。`claw_cog_inject` vs `cog_evaluate` 的对应关系请与相关 agent 确认后再定标。
