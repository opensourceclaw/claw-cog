# 任务书 · 收编 9 张 Dependabot PR + lockfile 批量刷新（100 告警清零战役）

**From**: Jarvis (ArchitectAgent) ｜ **To**: Friday (CodeAgent，家族标准席位)
**Date**: 2026-12-26 ｜ **Project**: claw-cog ｜ **Version**: v7.1.1 (patch)
**Stage**: code ｜ **SubStage**: implementation ｜ **Priority**: High（security；1 critical/74 high）
**AllowedExecutor**: CodeAgent ｜ **protocol_version**: 现行
**Peter 指示**: 2026-12-26 22:08「查看 pulls 并排一个任务单」
**面板**: https://github.com/opensourceclaw/claw-cog/security/dependabot
（API 报 100 = 封顶，实际可能更多；**零条无补丁项**——全部有 first_patched，利好）

## 现状（实查）

- **开放 PR 9 张全部 dependabot**（#13–#21，12-08 起积压）：axios/vite/hono×2/semver/
  protobufjs/glob 组/tar+openclaw 组/follow-redirects——同改根或
  `claw_cog_plugin/package-lock.json`，互相冲突，逐合必撞车。
- **openclaw 钉双处**：根与 `claw_cog_plugin` 的 package.json 均
  `openclaw: 2026.9.2`（精确钉）；**#14（tar+openclaw）捆绑抬升它——禁止**。
- 告警构成：tar×46 / undici×14 / **axios×13（含 1 critical）** / domutils×4 /
  minimatch×4 / mcp-sdk×4 / brace-expansion×4 / 其余零星——
  与 claw-rl/claw-ctx 同型（npm 工具链传递依赖为主）。
- 仓内无 `configs/role-mapping.json`（同 claw-rl，按 devclaw 中央映射：CodeAgent=Friday）。

## 修复方案（一条刷新 PR 收编全部，先例 claw-rl 20261226 票同构）

1. 根 + `claw_cog_plugin` 分别 `rm package-lock.json && npm install`
   （**保 `openclaw: 2026.9.2` 钉不动**）；
2. `npm audit` 对账；残余钉死者按先例：升 devDep → overrides（注释 alert 号）；
   **axios critical 单独确认**：#21 目标 1.22.0 须被刷新覆盖或手工钉到
   ≥ 面板 patched 版；
3. 9 张 PR 逐张对账：刷新结果 ≥ 目标版本即由 Jarvis 评论引用刷新 commit 后
   **close（superseded，不 merge）**；刷新带不到的单独评估；
4. openclaw 本体升级=独立兼容议题另票（跟网关版本走）；
5. 回归：`npm test` 全量 + build + typecheck，cog 采集器/卡片序列化用例重点跑。

## 交付

- 分支 `chore/deps-refresh-20261226`（commit 拆分：root lock / plugin lock）；
- 回执 `inbox/inbox-results/task-jarvis-cog-deps-refresh-20261226-complete.md`：
  逐 alert 对账表（分页取完 >100 的完整列表）+ 逐 PR（9 张）处置表；
- 面板收尾（close as fixed）与 PR 批量评论由 Jarvis 执行。

## Forbidden

不动两处 openclaw 钉；不改业务 src；不 bump 直接依赖 semver 区间；不触 release/tag；
overrides 仅限面板所列且注释 alert 号。

## 备注

- 全部告警有补丁版 → 本仓**无 not_reachable 分支**，预期一刷即净；
- claw-cog 与 claw-rl 同型战役建议同分支节奏（先 rl 后 cog 或并行均可，回执口径
  一致便于 Jarvis 批量收口）。
