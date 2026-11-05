# claw-cog Performance Baseline

> Generated: 2026-08-20 · macOS Darwin 20.6.0 · Node v22.23.1
> Run: `node scripts/perf-baseline.mjs`

## Paths measured

1. **Plugin cold load** — require(compiled `claw_cog_plugin/dist/index.js`) + `register(api)` (10 subprocess samples)
2. **Tool calls** — `claw_cog_status` (500) + `claw_cog_analyze` (300 in-process samples)

## Numbers

| Path | n | mean (ms) | p95 (ms) | p99 (ms) | min (ms) | max (ms) |
|------|---|-----------|----------|----------|----------|----------|
| pluginColdLoad | 10 | 23.465 | 28.782 | 28.782 | — | — |
| claw_cog_status | 500 | 0.003 | 0.004 | 0.019 | — | — |
| claw_cog_analyze | 300 | 0.016 | 0.032 | 0.103 | — | — |

## Method notes

- Entry re-exports `claw_cog_plugin/dist/index.js` (pre-compiled JS); measured
  directly, no tmp compile needed (no new npm dependencies).
- `register` also binds a `before_agent_start` session hook; the sample api mock
  provides `pluginConfig` / `logger` / `registerService` / `on` / `registerTool`.
- Baseline date: 2026-08-20 (MDT B-ALL-3).
