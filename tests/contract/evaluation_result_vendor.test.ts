/**
 * P3-3.3 — `EvaluationResult` vendored adoption (claw-eva v2.7.0), triple lock:
 *  1. constant interlock — vendored EVALUATION_RESULT_SCHEMA_VERSION === '1.0.0'
 *  2. fixture value lock — real MetaDResult (via computeMetaDPrime) → contract shape
 *  3. drift lock         — interface-shape assertions (output key surface, verdict
 *                          union); eva-side values are embedded, no cross-repo import
 * Plus the v2.7.0 ruling: `opts.verdict` is caller-supplied with no default
 * (no invented thresholds), and the adapter is pure forwarding over the mapper.
 */
import { describe, it, expect } from 'vitest';
import { computeMetaDPrime, type MetaDResult } from '../../src/assessment/meta_d_prime';
import {
  EVALUATION_RESULT_SCHEMA_VERSION,
  toEvaluationResultFromCog,
  type CanonicalVerdict,
  type EvaluationResult,
} from '../../src/contract/evaluation_result';
import { metaDResultToEvaluationResult } from '../../src/contract/meta_d_evaluation_result';

const realResult: MetaDResult = computeMetaDPrime([0.9, 0.8, 0.3, 0.2], [true, true, false, false]);
const emptyResult: MetaDResult = computeMetaDPrime([], []);
// A legal MetaDResult without the optional confidence face (meanConfCorrect omitted).
const noConfidence: MetaDResult = {
  metaDPrime: 0.5,
  efficiency: 0.7,
  type1Accuracy: 0.8,
  type2Accuracy: 0.75,
};

describe('lock 1: schema-version constant interlock', () => {
  it('vendored constant equals the eva-side value (claw-eva v2.7.0; embedded, no cross-repo import)', () => {
    expect(EVALUATION_RESULT_SCHEMA_VERSION).toBe('1.0.0');
  });

  it('every mapped result carries the interlocked version', () => {
    for (const result of [realResult, emptyResult, noConfidence]) {
      expect(toEvaluationResultFromCog(result, { verdict: 'pass' }).schemaVersion).toBe('1.0.0');
    }
  });
});

describe('lock 2: fixture value lock — real MetaDResult → contract shape', () => {
  it('carries source=cog and the caller verdict verbatim (never derived from the measurement)', () => {
    const verdicts: CanonicalVerdict[] = ['pass', 'fail', 'partial', 'neutral'];
    for (const verdict of verdicts) {
      const out = toEvaluationResultFromCog(realResult, { verdict });
      expect(out.source).toBe('cog');
      expect(out.verdict).toBe(verdict);
    }
  });

  it('preserves sourceVerdict when the caller supplies one, omits it otherwise', () => {
    const withSource = toEvaluationResultFromCog(realResult, {
      verdict: 'pass',
      sourceVerdict: 'host-accepted',
    });
    expect(withSource.sourceVerdict).toBe('host-accepted');
    const withoutSource = toEvaluationResultFromCog(realResult, { verdict: 'pass' });
    expect('sourceVerdict' in withoutSource).toBe(false);
  });

  it('score = type2Accuracy (the only 0..1-bounded primary metric)', () => {
    expect(toEvaluationResultFromCog(realResult, { verdict: 'pass' }).score).toBe(
      realResult.type2Accuracy
    );
    expect(toEvaluationResultFromCog(emptyResult, { verdict: 'neutral' }).score).toBe(
      emptyResult.type2Accuracy
    );
  });

  it('confidence = meanConfCorrect when present, omitted when the confidence face is absent', () => {
    expect(toEvaluationResultFromCog(realResult, { verdict: 'pass' }).confidence).toBe(
      realResult.meanConfCorrect
    );
    const noConf = toEvaluationResultFromCog(noConfidence, { verdict: 'pass' });
    expect('confidence' in noConf).toBe(false);
  });

  it('keeps native lossless — the raw MetaDResult survives verbatim', () => {
    for (const result of [realResult, emptyResult, noConfidence]) {
      expect(toEvaluationResultFromCog(result, { verdict: 'pass' }).native).toEqual(result);
    }
  });
});

describe('lock 3: drift lock — interface shape (embedded eva-side expectations)', () => {
  it('full cog path emits exactly the canonical key surface', () => {
    const out = toEvaluationResultFromCog(realResult, {
      verdict: 'pass',
      sourceVerdict: 'host-accepted',
    });
    expect(Object.keys(out).sort()).toEqual([
      'confidence',
      'native',
      'schemaVersion',
      'score',
      'source',
      'sourceVerdict',
      'verdict',
    ]);
  });

  it('optional faces drop out of the key surface when their sources are absent', () => {
    const out = toEvaluationResultFromCog(noConfidence, { verdict: 'pass' });
    expect(Object.keys(out).sort()).toEqual([
      'native',
      'schemaVersion',
      'score',
      'source',
      'verdict',
    ]);
  });

  it('verdict stays within the canonical union', () => {
    const canonical: CanonicalVerdict[] = ['pass', 'fail', 'partial', 'neutral'];
    expect(canonical).toContain(
      toEvaluationResultFromCog(realResult, { verdict: 'partial' }).verdict
    );
  });

  it('opts is REQUIRED — calling without it throws (no default verdict; v2.7.0 ruling)', () => {
    const callWithoutOpts = metaDResultToEvaluationResult as unknown as (
      r: MetaDResult
    ) => EvaluationResult;
    expect(() => callWithoutOpts(realResult)).toThrow();
  });

  it('adapter is pure forwarding — metaDResultToEvaluationResult ≡ toEvaluationResultFromCog', () => {
    const opts = { verdict: 'fail' as CanonicalVerdict, sourceVerdict: 'host-rejected' };
    const viaAdapter: EvaluationResult = metaDResultToEvaluationResult(realResult, opts);
    expect(viaAdapter).toEqual(toEvaluationResultFromCog(realResult, opts));
  });
});
