/**
 * claw-cog v5.4.0 - StageGuard Tests
 * Stage rebalance: CODE→BUILD requires design-review-gate AND code-review-gate
 *                  BUILD→TEST requires build-gate only
 *                  internal-verify-gate removed
 */

import { describe, it, expect, beforeEach } from "vitest";
import { StageGuard, Stage, Gate } from "../../src/process/StageGuard";

describe("StageGuard", () => {
  let guard: StageGuard;

  beforeEach(() => {
    guard = new StageGuard();
  });

  describe("CODE → BUILD transition", () => {
    it("allows transition when both design-review-gate AND code-review-gate are passed", () => {
      const result = guard.canTransition(Stage.CODE, Stage.BUILD, [
        Gate.DESIGN_REVIEW,
        Gate.CODE_REVIEW,
      ]);
      expect(result.allowed).toBe(true);
      expect(result.missingGates).toEqual([]);
    });

    it("blocks transition when design-review-gate is missing", () => {
      const result = guard.canTransition(Stage.CODE, Stage.BUILD, [
        Gate.CODE_REVIEW,
      ]);
      expect(result.allowed).toBe(false);
      expect(result.missingGates).toContain(Gate.DESIGN_REVIEW);
    });

    it("blocks transition when code-review-gate is missing", () => {
      const result = guard.canTransition(Stage.CODE, Stage.BUILD, [
        Gate.DESIGN_REVIEW,
      ]);
      expect(result.allowed).toBe(false);
      expect(result.missingGates).toContain(Gate.CODE_REVIEW);
    });

    it("blocks transition when both required gates are missing", () => {
      const result = guard.canTransition(Stage.CODE, Stage.BUILD, []);
      expect(result.allowed).toBe(false);
      expect(result.missingGates).toContain(Gate.DESIGN_REVIEW);
      expect(result.missingGates).toContain(Gate.CODE_REVIEW);
    });

    it("allows transition with extra gates present", () => {
      const result = guard.canTransition(Stage.CODE, Stage.BUILD, [
        Gate.DESIGN_REVIEW,
        Gate.CODE_REVIEW,
        Gate.BUILD,
      ]);
      expect(result.allowed).toBe(true);
      expect(result.missingGates).toEqual([]);
    });
  });

  describe("BUILD → TEST transition", () => {
    it("allows transition when build-gate is passed", () => {
      const result = guard.canTransition(Stage.BUILD, Stage.TEST, [
        Gate.BUILD,
      ]);
      expect(result.allowed).toBe(true);
      expect(result.missingGates).toEqual([]);
    });

    it("blocks transition when build-gate is missing", () => {
      const result = guard.canTransition(Stage.BUILD, Stage.TEST, []);
      expect(result.allowed).toBe(false);
      expect(result.missingGates).toContain(Gate.BUILD);
    });

    it("allows transition with only build-gate (single gate requirement)", () => {
      const result = guard.canTransition(Stage.BUILD, Stage.TEST, [Gate.BUILD]);
      expect(result.allowed).toBe(true);
      expect(result.requiredGates).toHaveLength(1);
    });

    it("allows transition with extra gates present", () => {
      const result = guard.canTransition(Stage.BUILD, Stage.TEST, [
        Gate.BUILD,
        Gate.CODE_REVIEW,
      ]);
      expect(result.allowed).toBe(true);
    });
  });

  describe("internal-verify-gate removal", () => {
    it("internal-verify-gate is not required for CODE → BUILD", () => {
      const result = guard.canTransition(Stage.CODE, Stage.BUILD, [
        Gate.DESIGN_REVIEW,
        Gate.CODE_REVIEW,
        // No internal-verify-gate
      ]);
      expect(result.allowed).toBe(true);
      expect(result.missingGates).not.toContain(Gate.INTERNAL_VERIFY);
    });

    it("internal-verify-gate is not required for BUILD → TEST", () => {
      const result = guard.canTransition(Stage.BUILD, Stage.TEST, [
        Gate.BUILD,
        // No internal-verify-gate
      ]);
      expect(result.allowed).toBe(true);
      expect(result.missingGates).not.toContain(Gate.INTERNAL_VERIFY);
    });

    it("internal-verify-gate is not in any required gates list", () => {
      const codeToBuildRequired = guard.getRequiredGates(Stage.CODE, Stage.BUILD);
      const buildToTestRequired = guard.getRequiredGates(Stage.BUILD, Stage.TEST);

      expect(codeToBuildRequired).not.toContain(Gate.INTERNAL_VERIFY);
      expect(buildToTestRequired).not.toContain(Gate.INTERNAL_VERIFY);
    });

    it("internal-verify-gate can be ignored if present but not required", () => {
      const result = guard.canTransition(Stage.CODE, Stage.BUILD, [
        Gate.DESIGN_REVIEW,
        Gate.CODE_REVIEW,
        Gate.INTERNAL_VERIFY, // Present but not required
      ]);
      expect(result.allowed).toBe(true);
    });
  });

  describe("getRequiredGates()", () => {
    it("returns design-review-gate and code-review-gate for CODE → BUILD", () => {
      const required = guard.getRequiredGates(Stage.CODE, Stage.BUILD);
      expect(required).toHaveLength(2);
      expect(required).toContain(Gate.DESIGN_REVIEW);
      expect(required).toContain(Gate.CODE_REVIEW);
    });

    it("returns only build-gate for BUILD → TEST", () => {
      const required = guard.getRequiredGates(Stage.BUILD, Stage.TEST);
      expect(required).toHaveLength(1);
      expect(required).toContain(Gate.BUILD);
    });
  });

  describe("validateTransition()", () => {
    it("returns valid result with all gates satisfied", () => {
      const result = guard.validateTransition({
        from: Stage.CODE,
        to: Stage.BUILD,
        passedGates: [Gate.DESIGN_REVIEW, Gate.CODE_REVIEW],
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it("returns invalid result with missing gates", () => {
      const result = guard.validateTransition({
        from: Stage.CODE,
        to: Stage.BUILD,
        passedGates: [Gate.CODE_REVIEW],
      });
      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(
        expect.stringContaining("design-review-gate")
      );
    });
  });

  describe("Gate enum values", () => {
    it("has DESIGN_REVIEW gate", () => {
      expect(Gate.DESIGN_REVIEW).toBe("design-review-gate");
    });

    it("has CODE_REVIEW gate", () => {
      expect(Gate.CODE_REVIEW).toBe("code-review-gate");
    });

    it("has BUILD gate", () => {
      expect(Gate.BUILD).toBe("build-gate");
    });

    it("INTERNAL_VERIFY gate exists for backward compatibility", () => {
      expect(Gate.INTERNAL_VERIFY).toBe("internal-verify-gate");
    });
  });

  describe("Stage enum values", () => {
    it("has CODE stage", () => {
      expect(Stage.CODE).toBe("code");
    });

    it("has BUILD stage", () => {
      expect(Stage.BUILD).toBe("build");
    });

    it("has TEST stage", () => {
      expect(Stage.TEST).toBe("test");
    });
  });

  describe("Edge cases", () => {
    it("handles invalid transition gracefully", () => {
      const result = guard.canTransition(Stage.CODE, Stage.TEST, []);
      expect(result.allowed).toBe(false);
      expect(result.reason).toBeDefined();
    });

    it("handles same-stage transition", () => {
      const result = guard.canTransition(Stage.CODE, Stage.CODE, []);
      expect(result.allowed).toBe(false);
    });

    it("handles backward transition (BUILD → CODE)", () => {
      const result = guard.canTransition(Stage.BUILD, Stage.CODE, []);
      expect(result.allowed).toBe(false);
    });
  });
});
