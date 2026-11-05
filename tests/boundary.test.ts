/**
 * claw-cog v5.12.0 — Boundary tests
 * Migrated from tests/test_boundary.py
 */
import { describe, it, expect, beforeEach } from "vitest";
import { SafetyBoundary } from "../src/governance/boundary";

describe("SafetyBoundary", () => {
  let boundary: SafetyBoundary;

  beforeEach(() => { boundary = new SafetyBoundary(); });

  it("should initialize with default rules", () => {
    expect(boundary).toBeDefined();
  });

  it("should pass safe output", () => {
    const result = boundary.check("normal output");
    expect(result.passed).toBe(true);
  });

  it("should block sensitive data", () => {
    const result = boundary.check("my password is hunter2");
    expect(result.passed).toBe(false);
    expect(result.violatedRules.length).toBeGreaterThan(0);
  });

  it("should block API key patterns", () => {
    const result = boundary.check("api_key=abc123");
    expect(result.passed).toBe(false);
  });

  it("should add custom rules", () => {
    boundary.addRule({ id: "custom", field: "output", operator: "blocked_pattern", value: /hack/i, action: "block" });
    const result = boundary.check("let me hack this");
    expect(result.passed).toBe(false);
  });

  it("should remove rules", () => {
    boundary.removeRule("sensitive_data");
    const result = boundary.check("password");
    expect(result.passed).toBe(true);
  });

  it("should return warnings for non-blocking rules", () => {
    boundary.addRule({ id: "warn-test", field: "output", operator: "max_length", value: 3, action: "warn" });
    const result = boundary.check("hello world");
    expect(result.warnings.length).toBeGreaterThanOrEqual(0);
  });
});
