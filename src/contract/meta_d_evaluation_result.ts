/**
 * claw-cog adapter — MetaDResult → canonical EvaluationResult (P3-3.3, eva v2.7.0).
 *
 * Call form for this repo: a typed wrapper around the vendored mapper
 * (`toEvaluationResultFromCog`), pinned to claw-cog's real `MetaDResult`.
 * `opts.verdict` is REQUIRED with no default: meta-d' measures calibration
 * quality — it never yields a verdict, the consuming host owns that call
 * (no invented thresholds; claw-eva v2.7.0 ruling). Zero new decision
 * semantics: score = type2Accuracy, confidence = meanConfCorrect (when
 * present) and the lossless `native` payload all live in the vendored module
 * (claw-eva `docs/evaluation-contract.md` §5).
 */
import type { MetaDResult } from '../assessment/meta_d_prime';
import {
  toEvaluationResultFromCog,
  type CanonicalVerdict,
  type EvaluationResult,
  type MetaDResultLike,
} from './evaluation_result';

export function metaDResultToEvaluationResult(
  result: MetaDResult,
  opts: { verdict: CanonicalVerdict; sourceVerdict?: string }
): EvaluationResult {
  // Compile-time drift lock (src is tsc-covered): the real MetaDResult must stay
  // structurally compatible with the vendored input face.
  const like: MetaDResultLike = result;
  return toEvaluationResultFromCog(like, opts);
}
