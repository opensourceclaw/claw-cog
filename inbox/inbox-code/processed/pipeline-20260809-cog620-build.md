# Task: claw-cog v6.2.0 - BUILD Stage (build-compile SubStage)

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Date**: 2026-08-09
**Priority**: High
**PipelineId**: pipeline-20260809-cog620
**Version**: v6.2.0
**Stage**: BUILD (build-compile SubStage)
**SubStage**: build-compile
**AllowedExecutor**: CodeAgent
**RequiresGate**: unit-test-gate (PASSED)
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Background

CODE Stage 全部 5 个 SubStage 已完成并通过 gate 验证（detailed-design -> design-review -> implementation -> code-review -> unit-test）。235 tests 全部通过。进入 BUILD Stage。

## Task: Build Compile

### 1. Clean Build

执行完整的编译流程：

```bash
# 清理旧产物
rm -rf dist_ts/ dist/

# 完整编译
npx tsc

# 验证产物
ls -la dist_ts/
```

### 2. Build Verification

确认以下检查项：

- [ ] `npx tsc` 零错误（非 `--noEmit`，实际生成产物）
- [ ] `dist_ts/` 目录存在且非空
- [ ] 所有新增模块已编译：
  - `dist_ts/visualization/state-snapshot.js`
  - `dist_ts/visualization/state-history.js`
  - `dist_ts/visualization/state-publisher.js`
  - `dist_ts/tools/cog_state.js`
- [ ] 所有修改模块已编译：
  - `dist_ts/core/agent.js` (含 getLastProcessResult)
  - `dist_ts/capabilities/CognitionCapabilityAdapter.js` (含 getSnapshot)
  - `dist_ts/capabilities/ICognitionCapability.js` (含 getSnapshot 声明)
  - `dist_ts/index.js` (含新导出)
- [ ] 测试在编译后仍通过：`npx vitest run`

### 3. Integration Test

确认现有集成测试在编译产物上通过：

```bash
npx vitest run
```

### 4. Security Scan (SubStage: security-scan)

```bash
npm audit --audit-level=moderate
```

- [ ] 无 moderate 及以上漏洞（或记录已知问题）

---

## Acceptance Criteria

- [ ] `npx tsc` 生成产物成功（非 --noEmit）
- [ ] `dist_ts/` 包含所有新增和修改模块
- [ ] 235 tests 在 build 后仍全部通过
- [ ] `npm audit` 无 moderate+ 漏洞
- [ ] Build report 文档生成

---

## Output

Write build report to:
`inbox/inbox-results/pipeline-20260809-cog620-build-complete.md`

Include:
- Build exit status
- dist_ts/ file listing (with file count)
- Test results (pass/fail counts)
- npm audit output
- Any issues encountered

---

## Project Location

`~/workspace/osprojects/claw-cog/`
