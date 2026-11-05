/**
 * claw-cog v5.12.0 — C1 Layer tests
 * Migrated from tests/test_c1.py (Adapted for TypeScript API)
 */
import { describe, it, expect, beforeEach } from "vitest";
import { C1Layer } from "../src/layers/c1";
import { C0Layer } from "../src/layers/c0";

describe("C1Layer", () => {
  let c1: C1Layer;
  let c0: C0Layer;

  beforeEach(() => {
    c1 = new C1Layer();
    c0 = new C0Layer();
  });

  it("should initialize", () => {
    expect(c1).toBeDefined();
  });

  it("should process c0 output", () => {
    const c0Result = c0.process("test content");
    const result = c1.process(c0Result);
    expect(result).toBeDefined();
    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
    expect(result.relevance).toBeDefined();
  });

  it("should handle empty c0 result", () => {
    const c0Result = c0.process("");
    const result = c1.process(c0Result);
    expect(result).toBeDefined();
  });

  it("should process with memory context", () => {
    const c0Result = c0.process("test content");
    const memory = [{ content: "previous", timestamp: Date.now() }];
    const result = c1.process(c0Result, memory);
    expect(result).toBeDefined();
  });

  it("should compute confidence within bounds", () => {
    const c0Result1 = c0.process("valid input");
    const c0Result2 = c0.process("");
    const r1 = c1.process(c0Result1);
    const r2 = c1.process(c0Result2);
    expect(r1.confidence).toBeGreaterThanOrEqual(0);
    expect(r1.confidence).toBeLessThanOrEqual(1);
    expect(r2.confidence).toBeGreaterThanOrEqual(0);
    expect(r2.confidence).toBeLessThanOrEqual(1);
  });
});
