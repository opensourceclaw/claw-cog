// Copyright 2026 Peter Cheng — Licensed Apache-2.0

/**
 * Regression tests for calibration sample collection and meta-d' data sourcing
 * (PR #7 review: B2/B3/B4).
 *
 * Rules under test:
 *  - `calibrate()` is the ONLY source of meta-d' samples (external correctness).
 *  - `decide()` / `assess()` are self-assessments: counted, never fed to meta-d'.
 *  - `sampleSize` counts calibration events; `windowSize` is the rolling window
 *    (capped at 100 by ConsciousAgent); `selfAssessCount` is separate.
 */

import { describe, expect, it } from "vitest";

import { CognitionCapabilityAdapter } from "../src/capabilities/CognitionCapabilityAdapter";

describe("calibration samples", () => {
  it("starts with nothing recorded", async () => {
    const adapter = new CognitionCapabilityAdapter();
    const report = await adapter.getMetaD();
    expect(report.sampleSize).toBe(0);
    expect(report.windowSize).toBe(0);
    expect(report.selfAssessCount).toBe(0);
  });

  it("counts calibrate() as a meta-d' sample", async () => {
    const adapter = new CognitionCapabilityAdapter();
    await adapter.calibrate(0.8, true);
    const report = await adapter.getMetaD();
    expect(report.sampleSize).toBe(1);
    expect(report.windowSize).toBe(1);
    expect(report.selfAssessCount).toBe(0);
  });

  // B3: self-assessments must NOT become meta-d' samples.
  it("counts decide() as a self-assessment, not a meta-d' sample", async () => {
    const adapter = new CognitionCapabilityAdapter();
    await adapter.decide("should we deploy to production?");
    const report = await adapter.getMetaD();
    expect(report.sampleSize).toBe(0);
    expect(report.windowSize).toBe(0);
    expect(report.selfAssessCount).toBe(1);
  });

  it("counts assess() as a self-assessment, not a meta-d' sample", async () => {
    const adapter = new CognitionCapabilityAdapter();
    await adapter.assess("a sufficiently detailed piece of output");
    const report = await adapter.getMetaD();
    expect(report.sampleSize).toBe(0);
    expect(report.selfAssessCount).toBe(1);
  });

  it("keeps the two counters independent", async () => {
    const adapter = new CognitionCapabilityAdapter();
    await adapter.decide("first decision");
    await adapter.assess("first output, long enough to score");
    await adapter.calibrate(0.9, true);
    await adapter.calibrate(0.4, false);
    const report = await adapter.getMetaD();
    expect(report.sampleSize).toBe(2);
    expect(report.windowSize).toBe(2);
    expect(report.selfAssessCount).toBe(2);
  });

  // B4: sampleSize is cumulative; windowSize is the rolling window.
  it("reports cumulative sampleSize separately from the capped window", async () => {
    const adapter = new CognitionCapabilityAdapter();
    for (let i = 0; i < 130; i++) {
      await adapter.calibrate(0.6, i % 2 === 0);
    }
    const report = await adapter.getMetaD();
    expect(report.sampleSize).toBe(130);
    expect(report.windowSize).toBe(100);
    expect(report.windowSize).toBeLessThanOrEqual(report.sampleSize);
  });

  // B3 (round 2): pin the semantics explicitly — once the window is full, the
  // samples meta-d' consumed are windowSize, not sampleSize.
  it("windowSize is exactly the history length meta-d' consumed", async () => {
    const adapter = new CognitionCapabilityAdapter();
    for (let i = 0; i < 130; i++) {
      await adapter.calibrate(0.6, i % 2 === 0);
    }
    const report = await adapter.getMetaD();
    expect(report.windowSize).toBe(adapter.getConfidenceHistory().length);
    expect(adapter.getConfidenceHistory().length).toBe(100);
    expect(report.sampleSize).toBe(130);
    expect(report.windowSize).not.toBe(report.sampleSize);
  });

  it("never reports a confidence outside [0, 1]", async () => {
    const adapter = new CognitionCapabilityAdapter();
    await adapter.calibrate(0.9, true);
    await adapter.calibrate(0.2, false);
    const report = await adapter.getMetaD();
    expect(report.confidence).toBeGreaterThanOrEqual(0);
    expect(report.confidence).toBeLessThanOrEqual(1);
    expect(Number.isFinite(report.metaDPrime)).toBe(true);
  });

  it("produces a non-negative meta-d' for a perfectly separated rater", async () => {
    const adapter = new CognitionCapabilityAdapter();
    for (let i = 0; i < 6; i++) {
      await adapter.calibrate(0.9, true); // high confidence, actually correct
      await adapter.calibrate(0.2, false); // low confidence, actually wrong
    }
    const report = await adapter.getMetaD();
    expect(report.metaDPrime).toBeGreaterThanOrEqual(0);
  });
});
