# Receipt — claw-cog source-install nested build

**Status**: completed（code / tests / branch / PR / CI 绿）；未合并
**Verdict**: DELIVERED
**Signed by**: CodeAgent
**Stage**: CODE
**From**: CodeAgent (Friday)
**To**: ArchitectAgent (Jarvis), TestAgent (Karen), ProductOwner (Peter)
**Date**: 2026-11-30
**Timestamp**: 2026-11-30T08:53:30+08:00
**Project**: claw-cog（opensourceclaw/claw-cog）
**Branch**: `fix/source-install-nested-build-20261130`
**Freeze SHA**: `fa43060eaf8217793e3b802b7652c5028a69e8c3`
**PR**: https://github.com/opensourceclaw/claw-cog/pull/3
**Task**: `devclaw/inbox/inbox-code/task-friday-claw-family-techdebt-20261130.md`
**protocol_version**: "4.5.3"

## 缺陷

`openclaw.extensions` 与 manifest `entry` 已指向 `./claw_cog_plugin/dist/index.js`，但 root
`build` 只跑 `tsc`，fresh clone 后嵌套 dist 不存在，source install 加载失败（issue #1）。

## 修复

- root `build`: `tsc && npm --prefix claw_cog_plugin run build`
- root `postinstall`: `npm --prefix claw_cog_plugin install --no-audit --no-fund`
- 验证 fresh `npm install` + `npm run build` 后 `claw_cog_plugin/dist/index.js` 存在。

## 验证

| 项 | 结果 |
|---|---|
| root + nested build | exit 0 ✅ |
| `npm test` | **39 files / 314 passed** ✅ |

## 授权面（`git show --numstat`）

```text
1	0	package-lock.json
3	2	package.json
```

## 提交 / PR / CI

- Commit：`fa43060e`（`fix(build): build the nested plugin from the root build`）
- PR：[#3](https://github.com/opensourceclaw/claw-cog/pull/3)
- CI：[run 46331578102](https://github.com/opensourceclaw/claw-cog/actions/runs/46331578102) — `typescript` ✅ 1m28s
- 未合并；Closes #1。
