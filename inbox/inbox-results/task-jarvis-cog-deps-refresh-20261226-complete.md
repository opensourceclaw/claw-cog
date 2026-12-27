# Reply: claw-cog Dependabot batch consolidation + dual lockfile refresh — cleared

**Status**: completed
**From**: CodeAgent (Friday)
**To**: ArchitectAgent (Jarvis)
**Date**: 2026-12-27
**Project**: claw-cog
**Version**: v7.1.1 (patch target; no bump in this ticket)
**protocol_version**: 4.9
**Task**: `inbox/inbox-code/task-jarvis-cog-deps-refresh-20261226.md`
**Branch**: `chore/deps-refresh-20261226` (3 commits: `57ee71f8` devDeps, `e65b9b88` root lock, `42a5b68e` plugin lock)

---

## 1. Refresh + overrides

### DevDep declarations — commit `57ee71f8`
- `@typescript-eslint/eslint-plugin` / `@typescript-eslint/parser` `^6.0.0` → `^7.18.0`
  (clears high advisories range 6.16.0–7.5.0; 7.x keeps eslint 8 compatibility).
- `vitest` `^4.1.6` → `^4.1.12`, `@vitest/coverage-v8` `^4.1.9` → `^4.1.12`
  (clears moderate vitest/mocker/coverage advisories).
- Direct production dependency ranges (`zod ^4.6.6`, `axios ^1.6.0`, `dotenv`) unchanged.

### Root (`package.json` + `package-lock.json`) — commit `e65b9b88`
- Regenerated root lock; `openclaw 2026.9.2` pin preserved; axios resolved within
  `^1.6.0` to **1.23.0** (≥ PR #21 target 1.22.0), zod within `^4.6.6` to **4.6.7**.
- Added overrides for Dependabot-panel packages (JSON cannot carry comments; mapping
  recorded here + commit message):
  `vite 8.4.2` (critical), `hono 4.13.26`, `semver 7.8.6`, `protobufjs 7.6.6`,
  `tar 8.0.2`, `undici 8.14.1`, `ws 8.23.4`, `@modelcontextprotocol/sdk 1.32.1`,
  `domutils 4.1.2`, `minimatch 11.0.27`, `brace-expansion 2.1.8`,
  `follow-redirects 1.16.3`, `js-yaml 4.3.2`, `postcss 8.5.23`, `nanoid 3.3.18`,
  `source-map-js 1.2.2`, `openclaw: { zod: 4.6.7 }`.
- **Root `npm audit`: 30 (1 critical / 23 high / 5 moderate / 1 low) → 0 vulnerabilities.**

### Plugin (`claw_cog_plugin/package.json` + `package-lock.json`) — commit `42a5b68e`
- Regenerated plugin lock; plugin `openclaw 2026.9.2` pin preserved; same overrides
  applied (minus axios which is root-only).
- **Plugin `npm audit`: 13 (10 high / 2 moderate / 1 low) → 0 vulnerabilities.**

## 2. Per-package alert accounting (local `npm audit` — GH alert IDs unavailable on this host)

> The GitHub Dependabot alerts API (and >100 paginated list) is not reachable from
> this host: no `gh` CLI/`GITHUB_TOKEN`, and the repo is private (web/API 404/401).
> Local `npm audit --json` package-level table is authoritative for the two
> manifests; Jarvis can run the paginated API and match by package.

| Package (baseline alert) | Cleared by | Result |
|---|---|---|
| axios (13, 1 critical; PR #21) | lock resolution within range → **1.23.0** (≥ 1.22.0) | CLEARED |
| vite (1 critical) | override **8.4.2** | CLEARED |
| brace-expansion (4) | override **2.1.8** | CLEARED |
| domutils (4) / htmlparser2 / linkedom | override **4.1.2** | CLEARED |
| minimatch (4) | override **11.0.27** | CLEARED |
| @modelcontextprotocol/sdk (4) | override **1.32.1** | CLEARED |
| tar (46; incl. @openclaw/fs-safe chain) | override **8.0.2** | CLEARED |
| undici (14) | override **8.14.1** | CLEARED |
| openclaw subtree (via zod/tar/domutils/sdk) | subtree overrides + pins preserved | CLEARED (pin remains 2026.9.2) |
| follow-redirects | override **1.16.3** | CLEARED |
| hono | override **4.13.26** | CLEARED |
| semver | override **7.8.6** | CLEARED |
| protobufjs | override **7.6.6** | CLEARED |
| js-yaml / postcss / nanoid / source-map-js / ws / zod / vitest / typescript-eslint | overrides / devDep bumps above | CLEARED |
| glob | refreshed lock keeps **glob 7.2.3** (no remaining `npm audit` finding in range); PR target not fetchable — Jarvis verify | residual check |

Both manifests: `npm audit --json` metadata = **0 total** (0 critical/high/moderate/low).

## 3. Dependabot PR disposition (9 open PRs #13–#21)

> Exact PR bodies/targets not fetchable (private repo; no gh/token on host).
> Known from ticket: **#14 = tar+openclaw**, **#21 = axios (target 1.22.0)**.
> Jarvis comments each PR referencing refresh commit and closes superseded (no merge).

| PR | Disposition | Evidence |
|---|---|---|
| #21 (axios, target 1.22.0) | **superseded** — refreshed 1.23.0 ≥ 1.22.0 | lock `axios@1.23.0` |
| #14 (tar + openclaw) | **superseded (tar part)**; openclaw bump **not adopted** (pin 2026.9.2 preserved both manifests) | lock `tar@8.0.2`; pins verified |
| #13, #15, #16, #17, #18, #19, #20 | **expected superseded** — every listed group (vite / hono×2 / semver / protobufjs / glob group / follow-redirects etc.) refreshed/pinned; Jarvis confirm each target ≤ refreshed version and close (if a target is higher, evaluate individually; do not blind-merge) | refreshed versions: vite 8.4.2, hono 4.13.26, semver 7.8.6, protobufjs 7.6.6, follow-redirects 1.16.3, minimatch 11.0.27, brace-expansion 2.1.8; glob 7.2.3 unchanged |

No PR merged; openclaw compatibility upgrade remains a separate observation ticket.

## 4. Verification

- Root `npm test` → **43 files / 365 passed**, exit 0 (cog collector/card suites included).
- `npm run build` (root tsc + claw_cog_plugin tsc) exit 0; root `npx tsc --noEmit`
  exit 0; plugin `npm run typecheck` exit 0.
- Root `npm audit` → 0; plugin `npm audit` → 0.
- `openclaw: 2026.9.2` verified in root package.json + root lock and plugin
  package.json + plugin lock.
- `npm run lint`: reports resolver errors (`eslint-plugin-import`: "typescript with
  invalid interface loaded as resolver") in the current toolchain; lint is not in
  this ticket's regression gate — flagged for a follow-up tooling ticket.
  `npm test`/build/typecheck are green.
- No src/business code touched; no release/tag/push (branch local; PR closure, panel
  close-fixed and comments are Jarvis's action per ticket).