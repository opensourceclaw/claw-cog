# claw-cog v6.1.0 PRD — IInferenceCapability

**Author**: Jarvis (B) · **Date**: 2026-08-01 · **Status**: PLAN

---

## 1. Background

claw-cog v6.0.0 已有 `ICognitionCapability`（calibrate/decide/assess/getMetaD），侧重于认知决策。v6.1.0 需要扩展为 `IInferenceCapability`，覆盖推理引擎的核心功能：infer（推理）、batchInfer（批量推理）、getStatus（状态查询）。

## 2. Goal

在现有 `ICognitionCapability` 基础上，新增 `IInferenceCapability` 接口，提供推理执行和能力状态查询。

## 3. Requirements

| 方法 | 描述 |
|------|------|
| `infer(input, options?)` | 单个推理请求，返回推理结果 |
| `batchInfer(inputs, options?)` | 批量推理 |
| `getStatus()` | 引擎状态 + 模型信息 |

```typescript
interface IInferenceCapability {
  readonly name: "inference";
  infer(input: string, options?: InferOptions): Promise<InferResult>;
  batchInfer(inputs: string[], options?: InferOptions): Promise<InferResult[]>;
  getStatus(): Promise<InferenceStatus>;
}
```

## 4. Relationship with ICognitionCapability

```
ICognitionCapability (v6.0.0)     IInferenceCapability (v6.1.0)
├─ calibrate()                     ├─ infer()
├─ decide()                        ├─ batchInfer()
├─ assess()                        └─ getStatus()
└─ getMetaD()
```

两个接口互补，不替代。

## 5. Acceptance

- [ ] IInferenceCapability 接口定义
- [ ] InferenceCapability 类实现
- [ ] `npm run build` + `npm test` pass
- [ ] 向后兼容（ICognitionCapability + 所有导出保留）
