#!/usr/bin/env node
/**
 * claw-cog v6.5.0 — Performance Baseline
 *
 * Paths:
 *   1. Plugin cold load  — require(claw_cog_plugin/dist/index.js) + register (10 subprocess samples)
 *   2. Tool calls        — claw_cog_status (500) + claw_cog_analyze (300 in-process samples)
 *
 * Usage: node scripts/perf-baseline.mjs
 * No new npm dependencies (node:child_process / node:perf_hooks).
 */

import { execFileSync } from "node:child_process";
import { performance } from "node:perf_hooks";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PLUGIN_JS = path.join(ROOT, "claw_cog_plugin", "dist", "index.js");

function stats(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const q = (p) => sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
  return {
    n: samples.length,
    meanMs: Number(mean.toFixed(3)),
    p95Ms: Number(q(0.95).toFixed(3)),
    p99Ms: Number(q(0.99).toFixed(3)),
    minMs: Number(sorted[0].toFixed(3)),
    maxMs: Number(sorted[sorted.length - 1].toFixed(3)),
  };
}

function runNode(code, cwd = ROOT) {
  return execFileSync(process.execPath, ["-e", `(async () => {\n${code}\n})().catch((e) => { console.error(e); process.exit(1); });`], {
    cwd, encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function collectTools(code) {
  return runNode(`
    const t0 = performance.now();
    const mod = require(${JSON.stringify(PLUGIN_JS)});
    const plugin = mod.default;
    const tools = {};
    plugin.register({
      pluginConfig: {},
      logger: { info: () => {}, warn: () => {}, error: () => {} },
      registerService: () => {},
      on: () => {},
      registerTool: (factory, opts) => {
        const t = typeof factory === "function" ? factory({}) : factory;
        for (const n of (opts?.names ?? [t.name])) tools[n] = t;
      },
    });
    ${code}
  `);
}

function measureColdLoad(n = 10) {
  const samples = [];
  for (let i = 0; i < n; i++) {
    samples.push(Number(collectTools(`console.log(Number((performance.now() - t0).toFixed(3)));`)));
  }
  return samples;
}

function measureTools() {
  const code = `
    // warmup
    for (let i = 0; i < 50; i++) await tools.claw_cog_status.execute("id", {});

    let samples = [];
    for (let i = 0; i < 500; i++) {
      const t0 = performance.now();
      await tools.claw_cog_status.execute("id", {});
      samples.push(performance.now() - t0);
    }
    const sort1 = [...samples].sort((a, b) => a - b);
    const mean1 = samples.reduce((a, b) => a + b, 0) / samples.length;
    const q1 = (p) => sort1[Math.min(sort1.length - 1, Math.ceil(p * sort1.length) - 1)];
    console.log(JSON.stringify({ n: 500, meanMs: Number(mean1.toFixed(4)), p95Ms: Number(q1(0.95).toFixed(4)), p99Ms: Number(q1(0.99).toFixed(4)) }));

    samples = [];
    for (let i = 0; i < 300; i++) {
      const t0 = performance.now();
      await tools.claw_cog_analyze.execute("id", { input: "analyze this input " + i });
      samples.push(performance.now() - t0);
    }
    const sort2 = [...samples].sort((a, b) => a - b);
    const mean2 = samples.reduce((a, b) => a + b, 0) / samples.length;
    const q2 = (p) => sort2[Math.min(sort2.length - 1, Math.ceil(p * sort2.length) - 1)];
    console.log(JSON.stringify({ n: 300, meanMs: Number(mean2.toFixed(4)), p95Ms: Number(q2(0.95).toFixed(4)), p99Ms: Number(q2(0.99).toFixed(4)) }));
  `;
  const [status, analyze] = collectTools(code).split("\n").filter(Boolean).map(JSON.parse);
  return { claw_cog_status: status, claw_cog_analyze: analyze };
}

function main() {
  console.log("=== claw-cog Performance Baseline ===\n");
  console.log(`Environment: ${process.platform} / Node ${process.version}`);
  console.log("[1/2] Plugin cold load (10 subprocess samples) ...");
  const load = stats(measureColdLoad());
  console.log(`      mean=${load.meanMs}ms p95=${load.p95Ms}ms p99=${load.p99Ms}ms`);
  console.log("[2/2] Tool calls (in-process samples) ...");
  const tools = measureTools();
  for (const [k, v] of Object.entries(tools)) console.log(`      ${k}: mean=${v.meanMs}ms p95=${v.p95Ms}ms p99=${v.p99Ms}ms`);

  const result = {
    generatedAt: new Date().toISOString(),
    environment: { platform: process.platform, arch: process.arch, node: process.version, cpus: os.cpus().length },
    paths: { pluginColdLoad: load, tools },
  };
  console.log("\n=== JSON ===\n" + JSON.stringify(result, null, 2));
  return result;
}

main();
