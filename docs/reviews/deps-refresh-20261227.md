# Dependency refresh review — 2026-12-27

Scope: root/plugin manifests and lockfiles; preserve openclaw 2026.9.2.
Hono overrides raised to 4.13.28 (PRs #19/#20); Vite to 8.4.4 (#17).

## Follow-up disposition

- Keep #15 OPEN. Its ESLint 10.16.0/typescript-eslint 8.75.0 migration removes glob; this batch retains ESLint 8/typescript-eslint 7 and glob 7.2.3. Handle as a separate tooling migration with configuration and regression validation. Do not label it superseded from audit=0.
- Keep #14 OPEN pending explicit disposition: tar fixes are included, but the bundled openclaw upgrade is intentionally not adopted. Compatibility upgrade needs separate authorization/review.
- #13/#16/#18/#21 target versions are covered by the lockfiles; #17/#19/#20 are covered by this follow-up. Do not close these PRs until this refresh is merged and default-branch results verified.
- Lint follow-up: observed 298 errors / 43 warnings before this follow-up, including resolver, unsafe types, naming and import order. Compare the pre-refresh baseline in an isolated worktree with its own dependencies; fix resolver first and classify remaining deltas. Do not disable rules or call all findings pre-existing without evidence. Lint is not a current CI step.
- Node 22 clean-install validation remains for CI; local validation uses Node 26.15.1 and existing dependency trees. Local success is not proof of clean-install compatibility.

Prior independent results: root 365 tests, plugin 11 tests, build and both typechecks passed; both audits zero. No business source changes.
