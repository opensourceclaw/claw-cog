/**
 * claw-cog v5.12.0 — ConsciousAgent tests
 * Migrated from tests/test_agent.py (Adapted for TypeScript API)
 */
import { describe, it, expect, beforeEach } from "vitest";
import { ConsciousAgent } from "../src/core/agent";

describe("ConsciousAgent", () => {
  let agent: ConsciousAgent;

  beforeEach(() => { agent = new ConsciousAgent(); });

  it("should initialize", () => {
    expect(agent).toBeDefined();
    expect(agent.config).toBeDefined();
    expect(agent.executor).toBeDefined();
    expect(agent.validator).toBeDefined();
  });

  it("should work with custom config", () => {
    const a = new ConsciousAgent({ c2_enabled: false });
    expect(a.config).toBeDefined();
    expect(a.config.c2_enabled).toBe(false);
  });

  it("should process simple input", () => {
    const result = agent.process("test input");
    expect(result).toBeDefined();
    expect(result.c0).toBeDefined();
    expect(result.c1).toBeDefined();
    expect(result.c2).toBeDefined();
  });

  it("should disable C2 via config", () => {
    const a = new ConsciousAgent({ c2_enabled: false });
    expect(a.config.c2_enabled).toBe(false);
  });

  it("should get meta-d report", () => {
    agent.process("test input");
    const report = agent.getMetaDReport();
    expect(report).toBeDefined();
    expect(report.metaDPrime).toBeDefined();
  });

  it("should get temporal state", () => {
    const state = agent.getTemporalState();
    expect(state).toBeDefined();
    expect(state.temporalAwareness).toBeDefined();
  });

  it("should record feedback", () => {
    agent.recordFeedback(0.8, true);
    agent.recordFeedback(0.6, false);
    const report = agent.getMetaDReport();
    expect(report).toBeDefined();
  });
});
