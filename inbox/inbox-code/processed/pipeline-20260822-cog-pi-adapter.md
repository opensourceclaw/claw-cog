# claw-cog pi-adapter (AgentTool 注册)

**To**: Jarvis (CodeAgent)
**From**: Friday (ArchitectAgent)
**Stage**: CODE
**Date**: 2026-08-22
**Pipeline**: 2-9 — 其余 pi-adapter

## 背景

claw-mem 已完成 pi-adapter（`pi_plugin/index.ts`），将 16 个 memory tools 包装为 pi agent 的 `AgentTool` 定义。现在 claw-cog 和 claw-rsi 也需要补齐。

claw-mem 的 pi-adapter 参考模板：`claw-mem/pi_plugin/index.ts`

## 任务：claw-cog 的 pi-adapter

### 1. 创建 `pi_plugin/index.ts`

claw-cog 有 3 个工具（contracts.tools）：`cog_analyze`、`cog_evaluate`、`cog_status`。

cog 的 bridge 在 `src/bridge.ts`，是 `CogBridge` 类（非 JSON-RPC，是字符串进字符串出）。需要适配为 `handleRequest` 风格。

**方案**：在 pi_plugin/index.ts 中创建一个小型 bridge 实例，注册 3 个 handler，然后通过 `handleRequest` 风格调用。

参考 claw-cog 的 `openclaw_plugin/index.ts` 了解每个 tool 的参数和返回类型：
- cog_analyze: params `{ input: string }` → DecisionResult
- cog_evaluate: params `{ output: unknown }` → AssessmentResult  
- cog_status: params `{}` → MetaDReport

**pi_plugin/index.ts 结构**：
```typescript
import type { AgentTool, AgentToolResult } from "@earendil-works/pi-agent-core";
import { Type } from "@sinclair/typebox";
import { CogBridge } from "../src/bridge";
import { CognitionCapabilityAdapter } from "../src/capabilities/CognitionCapabilityAdapter";

// 创建 bridge 实例并注册 handler
const bridge = new CogBridge();
const capability = new CognitionCapabilityAdapter();

bridge.register("cog_analyze", async (params) => {
  return capability.decide(String(params.input));
});
bridge.register("cog_evaluate", async (params) => {
  return capability.assess(params.output);
});
bridge.register("cog_status", async () => {
  return capability.getMetaD();
});

async function run(method: string, params: unknown, toolCallId: string): Promise<AgentToolResult<any>> {
  const req = JSON.stringify({ method, params });
  const res = await bridge.handle(req);
  const parsed = JSON.parse(res);
  const text = parsed.error ? JSON.stringify(parsed.error) : JSON.stringify(parsed.result ?? {});
  return { content: [{ type: "text", text }], details: {} };
}

export const cogTools: AgentTool[] = [
  {
    name: "cog_analyze",
    label: "Cog Analyze",
    description: "Analyze a decision input through the cognition layer",
    parameters: Type.Object({
      input: Type.String({ description: "Decision input text" }),
    }),
    execute: async (id, params) => run("cog_analyze", params, id),
  },
  {
    name: "cog_evaluate",
    label: "Cog Evaluate",
    description: "Evaluate output quality (A/B assessment)",
    parameters: Type.Object({
      output: Type.Optional(Type.Unknown({ description: "Output to assess" })),
    }),
    execute: async (id, params) => run("cog_evaluate", params, id),
  },
  {
    name: "cog_status",
    label: "Cog Status",
    description: "Get current cognitive state (meta-d report)",
    parameters: Type.Object({}),
    execute: async (id, params) => run("cog_status", params, id),
  },
];

export default cogTools;
```

### 2. 修改 `package.json`

在 exports 中加：
```json
"./pi": "./pi_plugin/index.ts"
```

在 peerDependencies 中加：
```json
"@earendil-works/pi-agent-core": "^0.84.2"
```

（如果已有 peerDependencies 字段就追加，没有就新建）

### 3. 验证

- 确保 `npx tsc --noEmit` 对 pi_plugin/index.ts 无类型错误
- 确保 `import { cogTools } from "claw-cog/pi"` 路径可解析

## 交付物

1. `pi_plugin/index.ts`（新文件）
2. `package.json`（修改：exports + peerDependencies）

## 验收标准

- [ ] pi_plugin/index.ts 语法正确，TypeScript 编译通过
- [ ] package.json exports 包含 `"./pi": "./pi_plugin/index.ts"`
- [ ] package.json peerDependencies 包含 `@earendil-works/pi-agent-core`
- [ ] 3 个 tool 定义完整（name/label/description/parameters/execute）