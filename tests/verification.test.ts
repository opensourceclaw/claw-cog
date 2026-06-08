// claw-cog v5.2.0 — Verification tests
import { describe, it, expect } from "vitest";
import { VerificationValidator as OutputValidator } from "../src/verification/validator";
import { QualityChecker as QualityAssessor } from "../src/verification/quality";
import { ConsistencyChecker } from "../src/verification/consistency";

describe("OutputValidator", () => {
  it("high confidence passes validation", () => {
    const v = new OutputValidator();
    const r = v.validate({ output: "Hello world", confidence: 0.8 });
    expect(r.valid).toBe(true);
  });

  it("low confidence fails", () => {
    const v = new OutputValidator();
    const r = v.validate({ output: "Hello world", confidence: 0.2 });
    expect(r.valid).toBe(false);
    expect(r.issues).toContain("Low confidence");
  });

  it("empty output fails", () => {
    const v = new OutputValidator();
    const r = v.validate({ output: "", confidence: 0.8 });
    expect(r.valid).toBe(false);
    expect(r.issues).toContain("Empty output");
  });

  it("high confidence with good output passes", () => {
    const v = new OutputValidator();
    const r = v.validate({ output: "valid output here", confidence: 0.9 });
    expect(r.valid).toBe(true);
  });
});

describe("QualityAssessor", () => {
  it("short string has issues", () => {
    const q = new QualityAssessor();
    const r = q.assess("short");
    expect(r.issues.length).toBeGreaterThan(0);
  });

  it("normal string passes", () => {
    const q = new QualityAssessor();
    const r = q.assess("This is a test string with some content.");
    expect(r.score).toBeGreaterThan(0);
    expect(r.issues.length).toBe(0);
  });
});

describe("ConsistencyChecker", () => {
  it("single result is consistent", () => {
    const cc = new ConsistencyChecker();
    const r = cc.check([{ output: "hello", confidence: 0.9 }]);
    expect(r.consistent).toBe(true);
  });

  it("two similar confidences is consistent", () => {
    const cc = new ConsistencyChecker();
    const r = cc.check([
      { output: "first message", confidence: 0.9 },
      { output: "second message", confidence: 0.85 }
    ]);
    expect(r.consistent).toBe(true);
  });

  it("high variance is inconsistent", () => {
    const cc = new ConsistencyChecker();
    const r = cc.check([
      { output: "first", confidence: 0.9 },
      { output: "second", confidence: 0.1 }
    ]);
    expect(r.consistent).toBe(false);
  });
});