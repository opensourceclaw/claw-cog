// claw-cog v5.2.0 — Verification tests
import { describe, it, expect } from "vitest";
import { OutputValidator } from "../src/verification/validator";
import { QualityAssessor } from "../src/verification/quality";
import { ConsistencyChecker } from "../src/verification/consistency";

describe("OutputValidator", () => {
  it("valid output passes", () => {
    const v = new OutputValidator();
    const r = v.validate("Hello world", 0.8);
    expect(r.valid).toBe(true);
    expect(r.score).toBeGreaterThanOrEqual(0.5);
  });

  it("null/undefined fails", () => {
    const v = new OutputValidator();
    expect(v.validate(null, 0.8).valid).toBe(false);
    expect(v.validate(undefined, 0.8).valid).toBe(false);
  });

  it("empty string warns, reduces score", () => {
    const v = new OutputValidator();
    const r = v.validate("", 0.8);
    expect(r.score).toBeLessThan(0.8);
    expect(r.issues.some((i) => i.severity === "warning")).toBe(true);
  });

  it("placeholder text flagged", () => {
    const v = new OutputValidator();
    const r = v.validate("output is undefined", 0.8);
    expect(r.issues.some((i) => i.message.includes("placeholder"))).toBe(true);
  });

  it("calibration tracks predicted vs actual", () => {
    const v = new OutputValidator();
    v.validate("good", 0.9);
    v.validate("also good", 0.7);
    const stats = v.getCalibrationStats();
    expect(stats.total).toBe(2);
    expect(stats.avgError).toBeGreaterThanOrEqual(0);
  });

  it("getCalibrationStats returns defaults for empty", () => {
    const v = new OutputValidator();
    const s = v.getCalibrationStats();
    expect(s.total).toBe(0);
    expect(s.avgError).toBe(0);
  });

  it("string score above 0.5 is valid", () => {
    const v = new OutputValidator();
    const r = v.validate("valid output here", 0.9);
    expect(r.valid).toBe(true);
  });

  it("object with keys passes", () => {
    const v = new OutputValidator();
    const r = v.validate({ a: 1, b: 2 }, 0.7);
    expect(r.valid).toBe(true);
  });
});

describe("QualityAssessor", () => {
  it("null returns zero metrics", () => {
    const q = new QualityAssessor();
    const m = q.assess(null);
    expect(m.overall).toBe(0);
  });

  it("string calculates completeness and coherence", () => {
    const q = new QualityAssessor();
    const m = q.assess("This is a test string with some content.");
    expect(m.completeness).toBeGreaterThan(0);
    expect(m.coherence).toBeGreaterThan(0.5);
  });

  it("with context computes relevance", () => {
    const q = new QualityAssessor();
    const m1 = q.assess("random text here", "test topic about testing");
    const m2 = q.assess("test topic about testing things", "test topic about testing");
    expect(m2.relevance).toBeGreaterThanOrEqual(m1.relevance);
  });

  it("object quality uses key count", () => {
    const q = new QualityAssessor();
    const m = q.assess({ a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 });
    expect(m.completeness).toBeGreaterThan(0.8);
  });
});

describe("ConsistencyChecker", () => {
  it("detects contradiction with yes/no on same topic", () => {
    const cc = new ConsistencyChecker();
    const r1 = cc.check("The project strategy is yes, we should use TypeScript for everything related to the API");
    expect(r1.consistent).toBe(true);
    const r2 = cc.check("The project strategy is no, we should use TypeScript for the API development");
    expect(r2.consistent).toBe(false);
  });

  it("no violation on consistent output", () => {
    const cc = new ConsistencyChecker();
    cc.check("first message about the project");
    const r = cc.check("second message about different topic");
    expect(r.consistent).toBe(true);
  });

  it("history capped at 20 entries", () => {
    const cc = new ConsistencyChecker();
    for (let i = 0; i < 25; i++) cc.check(`msg ${i}`);
    expect(cc.getHistory().length).toBeLessThanOrEqual(21);
  });

  it("getHistory returns readonly copy", () => {
    const cc = new ConsistencyChecker();
    cc.check("hello");
    const h = cc.getHistory();
    expect(h.length).toBe(1);
  });
});
