# claw-cog 代码改进计划

**Author**: Friday (A)
**Date**: 2026-07-19
**Status**: Plan — Awaiting Peter Approval

---

## 背景

根据 DevClaw 方法论对 claw-cog 进行全面评估，发现以下关键问题：

| 问题 | 严重度 | 影响 |
|------|:------:|------|
| 无生产依赖 | 🔴 高 | 无法在生产环境运行 |
| 无 ESLint/Prettier | 🟡 中 | 代码规范不一致 |
| 错误处理不足 | 🟡 中 | 运行时健壮性差 |
| CLI 缺失 | 🟡 中 | 工具化不足 |

---

## 目标

在 v5.10.0 基础上创建 v5.11.0，修复代码质量问题，为 v6.0.0 打好基础。

---

## 改进项

### P0: 添加生产依赖

**问题**：package.json dependencies 为空，无法在生产环境使用

**方案**：
```json
{
  "dependencies": {
    "zod": "^3.22.0",
    "axios": "^1.6.0",
    "dotenv": "^16.0.0"
  }
}
```

**文件**：
- package.json

---

### P1: 添加 ESLint + Prettier

**问题**：无代码规范检查

**方案**：添加标准化配置

**新增文件**：
- `.eslintrc.json` — ESLint 配置
- `.prettierrc` — Prettier 配置
- `.eslintignore` — 忽略文件

**检查规则**：
- TypeScript 类型检查
- 禁止 console.log
- 命名规范
- 导入排序

---

### P1: 增强错误处理

**问题**：代码中几乎无 throw/catch，运行时错误会导致崩溃

**方案**：在核心模块添加错误处理

**需要修改的文件**：
- src/execution/executor.ts — 添加 try-catch
- src/verification/orchestrator.ts — 添加错误边界
- src/governance/policy.ts — 添加策略验证错误
- src/modules/task-type/detector.ts — 添加输入验证

**错误类**：
```typescript
// src/exceptions.ts 已有基础定义，需扩展
export class ExecutionError extends Error { ... }
export class VerificationError extends Error { ... }
export class PolicyViolationError extends Error { ... }
```

---

### P2: 完善 CLI

**问题**：cli.ts 只有 1 行

**方案**：实现基本 CLI

**CLI 功能**：
```bash
claw-cog --help           # 显示帮助
claw-cog run <task>       # 执行任务
claw-cog verify <input>   # 验证输入
claw-cog version          # 显示版本
```

**新增文件**：
- `src/cli/index.ts` — CLI 入口
- `src/cli/commands.ts` — 命令实现

---

### P2: 增加边界测试

**问题**：当前测试主要覆盖正常路径，边界情况不足

**方案**：添加边界测试用例

**需要添加的测试**：
- 空输入处理
- 超长输入处理
- 异常类型处理
- 并发场景

---

## 实施计划

| Phase | 任务 | 工期 |
|:-----:|------|:----:|
| Phase 1 | 添加生产依赖 + ESLint/Prettier | Day 1 |
| Phase 2 | 增强错误处理 | Day 2 |
| Phase 3 | 完善 CLI | Day 3 |
| Phase 4 | 边界测试 | Day 4 |
| Phase 5 | Edith 验收 | Day 5 |

---

## 验收标准

- [ ] npm run build 通过
- [ ] npm test 通过 (无回归)
- [ ] ESLint 检查通过
- [ ] CLI 命令可用
- [ ] 错误处理覆盖核心模块

---

## 版本更新

v5.10.0 → v5.11.0

---

## 风险

| 风险 | 缓解措施 |
|------|----------|
| 依赖冲突 | 先在隔离环境测试 |
| ESLint 规则过严 | 逐步收紧 |
| CLI 设计变更 | 先实现核心功能 |

---

*Plan created by Friday (A) — 2026-07-19*
