# Task: claw-cog v6.3.0 - DEPLOY Stage

**From**: ArchitectAgent (A)
**To**: DeployAgent
**Date**: 2026-08-10
**PipelineId**: pipeline-20260810-cog630
**Stage**: DEPLOY
**Project**: claw-cog
**Version**: v6.3.0
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## 背景

RELEASE Stage 已完成（Peter 已批准）。v6.3.0 需要部署到本地。

## 任务

1. `git push origin main`
2. `git tag v6.3.0` + `git push origin v6.3.0`
3. `npm link` 更新本地链接
4. Smoke test: 验证 LoadEstimator / LoadThreshold / BehaviorHints 模块可加载
5. 运行 `npx vitest run` 确认部署后测试通过

## 验收标准

- [ ] git push 成功
- [ ] tag v6.3.0 创建并推送
- [ ] npm link 成功
- [ ] Smoke test 通过
- [ ] 部署后测试通过

## 输出文档

完成后在 `inbox/inbox-results/` 创建 `pipeline-20260810-cog630-deploy-complete.md`。
