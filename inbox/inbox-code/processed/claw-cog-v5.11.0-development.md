# Task: claw-cog v5.11.0 — 代码质量改进

**From**: Friday (A)
**To**: Jarvis (B)
**Date**: 2026-07-19
**Priority**: High
**Version**: v5.11.0
**Project**: claw-cog
**Project Location**: /Users/petercheng/workspace/osprojects/claw-cog

---

## Background

claw-cog 需要代码质量改进，当前版本 v5.10.0 存在以下问题：
- 无生产依赖
- 无 ESLint/Prettier
- 错误处理不足
- CLI 缺失

---

## Scope

### P0: 添加生产依赖

**文件**: `package.json`

添加以下依赖：
```json
{
  "dependencies": {
    "zod": "^3.22.0",
    "axios": "^1.6.0",
    "dotenv": "^16.0.0"
  }
}
```

---

### P1: 添加 ESLint + Prettier

**新增文件**:
- `.eslintrc.json` — ESLint 配置
- `.prettierrc` — Prettier 配置
- `.eslintignore` — 忽略文件

**ESLint 规则**:
- TypeScript 类型检查
- 禁止 console.log
- 命名规范
- 导入排序

---

### P1: 增强错误处理

**需要修改的文件**:
- `src/execution/executor.ts` — 添加 try-catch
- `src/verification/orchestrator.ts` — 添加错误边界
- `src/governance/policy.ts` — 添加策略验证错误
- `src/modules/task-type/detector.ts` — 添加输入验证

**扩展错误类** (`src/exceptions.ts`):
```typescript
export class ExecutionError extends Error { ... }
export class VerificationError extends Error { ... }
export class PolicyViolationError extends Error { ... }
```

---

### P2: 完善 CLI

**新增文件**:
- `src/cli/index.ts` — CLI 入口
- `src/cli/commands.ts` — 命令实现

**CLI 功能**:
```bash
claw-cog --help           # 显示帮助
claw-cog run <task>       # 执行任务
claw-cog verify <input>   # 验证输入
claw-cog version          # 显示版本
```

---

### P2: 边界测试

**添加测试**:
- 空输入处理
- 超长输入处理
- 异常类型处理
- 并发场景

---

## Version Update

更新 `package.json` 版本: `5.10.0` → `5.11.0`

---

## Acceptance Criteria

- [ ] npm run build 通过
- [ ] npm test 通过 (无回归)
- [ ] ESLint 检查通过
- [ ] CLI 命令可用
- [ ] CHANGELOG.md 添加条目

---

## Important

- ❌ 不要创建 GitHub Release
- ✅ 只需提交代码到本地分支
- ✅ 更新 CHANGELOG.md
