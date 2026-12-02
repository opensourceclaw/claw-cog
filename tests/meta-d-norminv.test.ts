// Copyright 2026 Peter Cheng — Licensed Apache-2.0

/**
 * Regression tests for the normal-inverse-CDF used by meta-d'.
 *
 * The shipped `normInv` was wrong in three independent ways and made every
 * meta-d' number unreliable:
 *
 *   normInv(0.01) -> +2.109  (expected -2.326)   sign flipped
 *   normInv(0.99) -> -2.109  (expected +2.326)   sign flipped
 *   normInv(0.25) -> -1.258  (expected -0.674)   magnitude wrong
 *   normInv(0.05) -> +1.702  (expected -1.645)   sign + magnitude wrong
 *
 * The reference values below are the standard normal quantiles and are
 * asserted as literals, independent of the implementation.
 */

import { describe, expect, it } from "vitest";

import { MetaDPrime, computeMetaDPrime } from "../src/assessment/meta_d_prime";

/** Standard normal quantiles, verified against precomputed tables. */
const QUANTILES: Array<[number, number]> = [
  [0.001, -3.0902],
  [0.005, -2.5758],
  [0.01, -2.3263],
  [0.025, -1.96],
  [0.05, -1.6449],
  [0.1, -1.2816],
  [0.25, -0.6745],
  [0.5, 0],
  [0.75, 0.6745],
  [0.9, 1.2816],
  [0.95, 1.6449],
  [0.975, 1.96],
  [0.99, 2.3263],
  [0.995, 2.5758],
  [0.999, 3.0902],
];

describe("normInv (standard normal quantile)", () => {
  const calculator = new MetaDPrime();
  // The implementation is private; reach it the same way `calculate` does.
  const normInv = (p: number): number => (calculator as any).normInv(p);

  it.each(QUANTILES)("normInv(%f) === %f", (p, expected) => {
    expect(normInv(p)).toBeCloseTo(expected, 3);
  });

  it("is antisymmetric around 0.5", () => {
    for (const p of [0.001, 0.01, 0.05, 0.25, 0.4]) {
      expect(normInv(p)).toBeCloseTo(-normInv(1 - p), 3);
    }
  });

  it("is strictly increasing", () => {
    let prev = -Infinity;
    for (const [p] of QUANTILES) {
      const z = normInv(p);
      expect(z).toBeGreaterThan(prev);
      prev = z;
    }
  });

  it("propagates NaN instead of returning a bogus Infinity", () => {
    expect(normInv(NaN)).toBeNaN();
  });

  it("returns signed infinities only outside the open unit interval", () => {
    expect(normInv(0)).toBe(-Infinity);
    expect(normInv(1)).toBe(Infinity);
    expect(normInv(-0.5)).toBe(-Infinity);
    expect(normInv(1.5)).toBe(Infinity);
  });
});

describe("dPrime from known SDT inputs", () => {
  const calculator = new MetaDPrime();

  it("returns 0 for chance-level detection", () => {
    // hit rate = false-alarm rate = 0.5
    const { dPrime, criterion } = calculator.calculate(50, 50, 100, 100);
    expect(dPrime).toBeCloseTo(0, 2);
    expect(criterion).toBeCloseTo(0, 2);
  });

  it("is POSITIVE for good detection", () => {
    // hit rate 0.9, false-alarm rate 0.1 -> d' ~ 2.56
    const { dPrime } = calculator.calculate(90, 10, 100, 100);
    expect(dPrime).toBeGreaterThan(0);
    expect(dPrime).toBeCloseTo(2.563, 2);
  });

  it("is NEGATIVE for inverted (worse than chance) detection", () => {
    // hit rate 0.1, false-alarm rate 0.9 -> d' ~ -2.56
    const { dPrime } = calculator.calculate(10, 90, 100, 100);
    expect(dPrime).toBeLessThan(0);
    expect(dPrime).toBeCloseTo(-2.563, 2);
  });

  it("grows with separation between hit rate and false-alarm rate", () => {
    const weak = calculator.calculate(60, 40, 100, 100).dPrime;
    const strong = calculator.calculate(80, 20, 100, 100).dPrime;
    expect(strong).toBeGreaterThan(weak);
    expect(weak).toBeGreaterThan(0);
  });
});

describe("computeMetaDPrime sanity", () => {
  it("is non-negative for a well-calibrated (perfectly separated) rater", () => {
    // High confidence only when correct, low confidence only when incorrect.
    const confidences = [0.9, 0.9, 0.9, 0.9, 0.2, 0.2, 0.2, 0.2];
    const correctness = [true, true, true, true, false, false, false, false];
    const result = computeMetaDPrime(confidences, correctness);
    expect(result.metaDPrime).toBeGreaterThanOrEqual(0);
    expect(result.efficiency).toBeGreaterThanOrEqual(0);
    expect(result.efficiency).toBeLessThanOrEqual(1);
  });

  it("returns zeros with no samples", () => {
    const result = computeMetaDPrime([], []);
    expect(result.metaDPrime).toBe(0);
    expect(result.efficiency).toBe(0);
  });
});
