# Report: claw-cog pi-adapter (AgentTool 注册)

**Status**: completed
**From**: CodeAgent (Jarvis)
**Date**: 2026-08-22
**Pipeline**: 2-9 — 其余 pi-adapter

---

## Completed

### 交付物状态

`pi_plugin/index.ts` 已存在（Friday 预配草稿），本次**核对 API 并纳入类型检查**，3 个 AgentTool（cog_analyze / cog_evaluate / cog_status）完整。

### API 核对（cog 特有）

1. **CogBridge 签名匹配**：`register(method, handler: (p: Record<string, unknown>) => Promise<unknown>)`、`handle(request: string): Promise<string>`（返回 `JSON.stringify({ result | error })`）——草稿用法一致，无需改动。
2. **`initialize?.()` 无效调用移除**：`CognitionCapabilityAdapter` 无 initialize 方法（TS2339），已移除（decide/assess/getMetaD 首次调用即建对象，无需预热）。
3. **params 类型**：cog 的 run 辅助函数 `params: unknown` 直接透传 JSON-RPC 风格调用，无访问属性，无需 cast（与 claw-mem 同模式）。

### tsconfig.pi.json（新增，两项目）

主 tsconfig `rootDir: "./src"` + `main: "dist/index.js"`——不能像 claw-mem 改成 `rootDir: "."`（会破坏 dist 布局）。新增 `tsconfig.pi.json`（extends 主配置，`rootDir: "."` + `noEmit: true`，include 加 pi_plugin），用 `npx tsc --noEmit -p tsconfig.pi.json` 类型检查，主构建零影响。

### 依赖补齐

- `@sinclair/typebox@^0.34.52` → **dependencies**（此前 cog 无 typebox，草稿无法解析）
- `@earendil-works/pi-agent-core@^0.84.2` → **devDependencies**（本地类型检查用；peerDependencies 已由 Friday 预配）

## Test Results（内建质量）

| 项 | 结果 |
|---|---|
| `npx tsc --noEmit -p tsconfig.pi.json` | ✅ 0 错误 |
| 运行时导入验证（vitest） | ✅ 3 工具导出正确；cog_status / cog_analyze 经 CogBridge 真实执行 |
| `import { cogTools } from "@opensourceclaw/claw-cog/pi"` | ✅ exports 解析正确（原生 node 无法加载 .ts 图属预期，消费方 tsx 加载，与 claw-mem 同模式） |
| `npm run build`（主构建） | ✅ 通过，dist 布局不变 |
| 全量测试 | ✅ **300/300 passed**（37 files，0 failed） |

## 备注

- cog package.json 无 `"type": "module"`——原生 node 加载 .ts 时有 MODULE_TYPELESS 警告（消费方 tsx 加载不受影响），如需消除可后续加 `"type": "module"`（需同时评估 cli 构建影响，不在本任务范围）。

## 改动文件

- `pi_plugin/index.ts`（移除无效 initialize 调用，其余保留草稿）
- `tsconfig.pi.json`（新增）
- `package.json`（+typebox dependencies、+pi-agent-core devDependencies）

未 git commit（Friday 收口）。
