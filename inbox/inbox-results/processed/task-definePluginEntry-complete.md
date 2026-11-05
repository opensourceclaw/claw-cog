# Report: claw-cog — migrate to modern definePluginEntry

**Status**: completed
**From**: Jarvis (CodeAgent)
**Date**: 2026-08-28
**PipelineId**: task-definePluginEntry

---

## Completed

1. **入口迁移**：`claw_cog_plugin/src/index.ts` → `definePluginEntry({...})`，工具 TypeBox `parameters` + 现代 `registerTool(ToolDefinition)`，抽取 `registerTools` 供单测（`__resetForTests` 隔离）。hooks（before_agent_start 注入 / agent_end meta-d 日志）与 TsBridge 服务保留。
2. **工具名定标（以 manifest `contracts.tools` 为准）**：
   - `claw_cog_status` → `cog_status`（meta-d 报告）
   - `claw_cog_analyze` → `cog_analyze`（decide 决策）
   - `claw_cog_inject` → `cog_evaluate`（assess 输出质量评估）
   - 定标后 3 工具：`cog_analyze` / `cog_evaluate` / `cog_status`
3. **manifest**：`contracts.tools` 与运行时一致，补 `entry`。
4. **tsconfig.json**：NodeNext 模块解析。
5. **清理**：孤儿 `openclaw_plugin/index.ts` 删除；测试改指向 `registerTools`。

## Test Results (内建质量)

- `npm run build` ✅
- `vitest run`（plugin-tools.test.ts：3 工具注册 + 3 execute 冒烟 + 隔离守卫）✅
- `openclaw plugins inspect claw-cog --runtime`：`status=loaded`，toolNames == `contracts.tools`（3 个）✅

## 备注

- `agent_end` hook 被网关拦（`plugins.entries.claw-cog.hooks.allowConversationAccess` 未配置）——既有配置问题，非本次迁移引入。
- 未提交（git-commit 归 Friday 阶段）。
