// claw-cog v5.3.0 — Verification module comprehensive tests
import { describe, it, expect, beforeEach } from "vitest";
import { Calibrator } from "../src/verification/calibrator";
import { calcAccuracy, calcCalibration } from "../src/verification/metrics";
import { VerificationOrchestrator } from "../src/verification/orchestrator";
import { VerificationValidator as OutputValidator } from "../src/verification/validator";
import { QualityChecker as QualityAssessor } from "../src/verification/quality";
import { ConsistencyChecker } from "../src/verification/consistency";

describe("Calibrator", () => {
  let calibrator: Calibrator;

  beforeEach(() => {
    calibrator = new Calibrator();
  });

  it("calibrates confidence with default temperature", () => {
    const result = calibrator.calibrate(0.5);
    expect(result.rawConfidence).toBe(0.5);
    expect(result.calibratedConfidence).toBeGreaterThan(0);
    expect(result.calibratedConfidence).toBeLessThan(1);
    expect(result.method).toBe("temperature");
  });

  it("calibrates high confidence", () => {
    const result = calibrator.calibrate(0.9);
    expect(result.calibratedConfidence).toBeGreaterThan(0.5);
  });

  it("calibrates low confidence", () => {
    const result = calibrator.calibrate(0.1);
    expect(result.calibratedConfidence).toBeLessThan(0.5);
  });

  it("calibrates with historical accuracy", () => {
    const result = calibrator.calibrate(0.8, 0.7);
    expect(result.rawConfidence).toBe(0.8);
    expect(result.ece).toBeGreaterThanOrEqual(0);
  });

  it("handles edge case: zero confidence", () => {
    const result = calibrator.calibrate(0);
    expect(result.calibratedConfidence).toBe(0);
  });

  it("handles edge case: confidence = 1", () => {
    const result = calibrator.calibrate(1);
    expect(result.calibratedConfidence).toBeLessThanOrEqual(1);
  });

  it("updates temperature", () => {
    calibrator.updateTemperature(2.0);
    const result = calibrator.calibrate(0.5);
    expect(result).toBeDefined();
  });

  it("clamps temperature to valid range", () => {
    calibrator.updateTemperature(10); // Should be clamped to 5
    calibrator.updateTemperature(0.05); // Should be clamped to 0.1
    const result = calibrator.calibrate(0.5);
    expect(result).toBeDefined();
  });
});

describe("Verification Metrics", () => {
  describe("calcAccuracy", () => {
    it("calculates accuracy for all correct", () => {
      const acc = calcAccuracy([true, true, true], [true, true, true]);
      expect(acc).toBe(1);
    });

    it("calculates accuracy for half correct", () => {
      const acc = calcAccuracy([true, false], [true, true]);
      expect(acc).toBe(0.5);
    });

    it("returns 0 for empty array", () => {
      const acc = calcAccuracy([], []);
      expect(acc).toBe(0);
    });

    it("handles all wrong predictions", () => {
      const acc = calcAccuracy([false, false], [true, true]);
      expect(acc).toBe(0);
    });
  });

  describe("calcCalibration", () => {
    it("calculates ECE for perfect calibration", () => {
      const ece = calcCalibration([0.9, 0.8], [true, true]);
      expect(ece).toBeLessThan(0.2);
    });

    it("returns 0 for empty array", () => {
      const ece = calcCalibration([], []);
      expect(ece).toBe(0);
    });

    it("calculates ECE for poor calibration", () => {
      const ece = calcCalibration([0.9, 0.1], [false, true]);
      expect(ece).toBeGreaterThan(0.5);
    });
  });
});

describe("VerificationOrchestrator", () => {
  let orchestrator: VerificationOrchestrator;

  beforeEach(() => {
    orchestrator = new VerificationOrchestrator();
  });

  it("registers checks", () => {
    orchestrator.register("test-check", async () => ({
      passed: true,
      score: 1.0,
      details: "OK"
    }));
    expect(orchestrator.checkCount).toBe(1);
  });

  it("runs all checks", async () => {
    orchestrator.register("check1", async () => ({
      passed: true,
      score: 1.0,
      details: "Passed"
    }));
    orchestrator.register("check2", async () => ({
      passed: false,
      score: 0.5,
      details: "Failed"
    }));

    const results = await orchestrator.runAll();
    expect(results.length).toBe(2);
    expect(results[0].status).toBe("passed");
    expect(results[1].status).toBe("failed");
  });

  it("handles check errors", async () => {
    orchestrator.register("error-check", async () => {
      throw new Error("Test error");
    });

    const results = await orchestrator.runAll();
    expect(results[0].status).toBe("failed");
    expect(results[0].details).toContain("Error");
  });

  it("calculates pass rate", async () => {
    orchestrator.register("pass", async () => ({
      passed: true,
      score: 1,
      details: ""
    }));
    orchestrator.register("fail", async () => ({
      passed: false,
      score: 0,
      details: ""
    }));

    await orchestrator.runAll();
    expect(orchestrator.lastPassRate()).toBe(0.5);
  });

  it("returns 1 for no history", () => {
    expect(orchestrator.lastPassRate()).toBe(1);
  });

  it("reset clears all checks", () => {
    orchestrator.register("check", async () => ({
      passed: true,
      score: 1,
      details: ""
    }));
    orchestrator.reset();
    expect(orchestrator.checkCount).toBe(0);
  });
});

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