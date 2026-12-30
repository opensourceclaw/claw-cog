#!/usr/bin/env node
/**
 * claw-cog Bridge Unit Tests
 *
 * Tests the TsBridge class (TypeScript core, no Python subprocess):
 * - Module loading
 * - Lifecycle (connect/disconnect no-op)
 * - Core capabilities (status, analysis, reflection, temporal)
 */

const { TsBridge } = require("../dist/bridge.js");

const PASS = "\x1b[32m✓\x1b[0m";
const FAIL = "\x1b[31m✗\x1b[0m";

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ${PASS} ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ${FAIL} ${name}: ${e.message}`);
    failed++;
  }
}

async function run() {
  console.log("[test] claw-cog Bridge Tests\n");

  console.log("[Unit] Module & Config:");
  test("module exports TsBridge", () => {
    if (typeof TsBridge !== "function") throw new Error("not a constructor");
  });

  test("creates bridge with default config", () => {
    const bridge = new TsBridge();
    if (!bridge.isConnected()) throw new Error("should be connected");
  });

  test("creates bridge with custom config", () => {
    const bridge = new TsBridge({ gnwtEnabled: true, metaDEnabled: false });
    if (typeof bridge !== "object") throw new Error("construction failed");
  });

  test("isConnected returns true (TS core always ready)", () => {
    const bridge = new TsBridge();
    if (bridge.isConnected() !== true) throw new Error("should be true");
  });

  console.log("\n[Unit] Core Capabilities:");
  test("getConsciousnessStatus returns agent state", async () => {
    const bridge = new TsBridge();
    const state = await bridge.getConsciousnessStatus();
    if (state == null) throw new Error("no state returned");
  });

  test("analyzeConsciousness returns process + metrics", async () => {
    const bridge = new TsBridge();
    const result = await bridge.analyzeConsciousness("hello");
    if (!result.process) throw new Error("no process result");
  });

  test("injectConsciousness stays silent for an uncalibrated bridge", async () => {
    const bridge = new TsBridge();
    const result = await bridge.injectConsciousness();
    // v7.1.1: no calibration samples yet => silent (fresh/uncalibrated env is a no-op)
    if (result.injected !== false || result.context !== null) throw new Error("expected {injected:false, context:null} for uncalibrated bridge");
  });

  test("getMetaDReport returns report", async () => {
    const bridge = new TsBridge();
    const report = await bridge.getMetaDReport();
    if (report == null) throw new Error("no report");
  });

  test("getTemporalState returns state", async () => {
    const bridge = new TsBridge();
    const state = await bridge.getTemporalState();
    if (state == null) throw new Error("no state");
  });

  console.log("\n[Unit] Lifecycle:");
  test("connect resolves", async () => {
    await new TsBridge().connect();
  });

  test("disconnect on unconnected bridge is safe", async () => {
    const bridge = new TsBridge();
    await bridge.disconnect();
    if (bridge.isConnected() !== true) throw new Error("should remain connected");
  });

  // ── Summary ──
  console.log("\n========================================");
  console.log(`Results: ${passed}/${passed + failed} passed`);
  console.log("========================================");

  if (failed > 0) process.exit(1);
}

run().catch((e) => {
  console.error("Test runner error:", e.message);
  process.exit(1);
});
