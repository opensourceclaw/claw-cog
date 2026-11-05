# Task: claw-cog v6.2.0 - DEPLOY Stage

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Date**: 2026-08-09
**Priority**: High
**PipelineId**: pipeline-20260809-cog620
**Version**: v6.2.0
**Stage**: DEPLOY
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Background

RELEASE Stage 完成，Peter 已批准 release-approval-gate。进入 DEPLOY Stage。

## Task: Deploy + Verify

### 1. Push to GitHub

```bash
cd ~/workspace/osprojects/claw-cog
git push origin main
git push origin v6.2.0
```

### 2. npm link (local deploy)

claw-cog 是内部组件库，不发布到 npm registry。使用 local link 部署：

```bash
cd ~/workspace/osprojects/claw-cog
npm link
```

### 3. Smoke Test

部署后验证基本功能可用：

```bash
# 验证模块可加载
node -e "
const { StateSnapshot, StateHistory, StatePublisher, cogState } = require('./dist/index.js');
console.log('StateSnapshot:', typeof StateSnapshot);
console.log('StateHistory:', typeof StateHistory);
console.log('StatePublisher:', typeof StatePublisher);
console.log('cogState:', typeof cogState);
console.log('All modules loaded successfully');
"

# 验证测试通过
npx vitest run
```

### 4. Deploy Verify

确认以下检查项：

- [ ] git push 成功（main + tag）
- [ ] `npm link` 成功
- [ ] 模块可从 dist/ 加载
- [ ] 235 tests 在 deploy 后仍通过
- [ ] `npm ls -g claw-cog` 确认 link 生效

---

## Acceptance Criteria

- [ ] 代码已推送到 GitHub
- [ ] Tag v6.2.0 已推送
- [ ] npm link 成功
- [ ] Smoke test 通过
- [ ] 全量测试通过

---

## ⚠️ Important Notes

- ❌ **不创建 GitHub Release**（claw-cog 是内部组件，不需要）
- ❌ **不发布到 npm registry**（使用 local link）
- ✅ Local deploy level: `local`

---

## Output

Write deploy report to:
`inbox/inbox-results/pipeline-20260809-cog620-deploy-complete.md`

Include:
- git push result
- npm link result
- Smoke test output
- Test results
- Deploy level: local
- Any issues encountered

---

## Project Location

`~/workspace/osprojects/claw-cog/`
