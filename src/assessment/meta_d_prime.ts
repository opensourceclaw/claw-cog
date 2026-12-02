// claw-cog v5.0.0 — Meta-d' assessment module

/** Signal Detection Theory meta-d' calculator */
export class MetaDPrime {
  calculate(hits: number, falseAlarms: number, totalSignals: number, totalNoise: number): { dPrime: number; criterion: number } {
    // Handle zero cases
    if (totalSignals === 0 || totalNoise === 0) {
      return { dPrime: 0, criterion: 0 };
    }
    
    const hitRate = hits / totalSignals;
    const faRate = falseAlarms / totalNoise;
    
    // Only clamp if not perfect (1.0) or zero - allow perfect separation
    const clampedHitRate = hitRate === 1 ? 0.99 : (hitRate === 0 ? 0.01 : Math.min(0.99, Math.max(0.01, hitRate)));
    const clampedFaRate = faRate === 1 ? 0.99 : (faRate === 0 ? 0.01 : Math.min(0.99, Math.max(0.01, faRate)));
    
    const zHit = this.normInv(clampedHitRate);
    const zFA = this.normInv(clampedFaRate);
    const dPrime = zHit - zFA;
    const criterion = -(zHit + zFA) / 2;
    return { dPrime: Math.round(dPrime * 100) / 100, criterion: Math.round(criterion * 100) / 100 };
  }

  /**
   * Inverse of the standard normal CDF (Peter Acklam's rational approximation,
   * |error| < 1.15e-9 over (0, 1)).
   *
   * The previous implementation was wrong in three independent ways — the sign
   * of both tails was flipped, the tail magnitude was off, and the branch
   * boundary at |p - 0.5| = 0.425 collapsed the central region. Every meta-d'
   * value derived from it was therefore meaningless. Reference values are
   * pinned by tests/meta-d-norminv.test.ts.
   */
  private normInv(p: number): number {
    if (Number.isNaN(p)) return NaN;
    if (!(p > 0 && p < 1)) {
      // Outside the open unit interval the quantile is unbounded.
      return p <= 0 ? -Infinity : Infinity;
    }

    const a = [
      -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
      1.38357751867269e2, -3.066479806614716e1, 2.506628277459239,
    ];
    const b = [
      -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
      6.680131188771972e1, -1.328068155288572e1,
    ];
    const c = [
      -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
      -2.549732539343734, 4.374664141464968, 2.938163982698783,
    ];
    const d = [
      7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996,
      3.754408661907416,
    ];

    const pLow = 0.02425;
    const pHigh = 1 - pLow;
    let q: number;
    let r: number;

    if (p < pLow) {
      // Lower tail
      q = Math.sqrt(-2 * Math.log(p));
      return (
        (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
      );
    }
    if (p <= pHigh) {
      // Central region
      q = p - 0.5;
      r = q * q;
      return (
        ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
      );
    }
    // Upper tail
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
}

export interface MetaDResult {
  metaDPrime: number;
  efficiency: number;
  type1Accuracy: number;
  type2Accuracy: number;
  meanConfCorrect?: number;
  stdPooled?: number;
}

/**
 * Compute meta-d' from confidence ratings and correctness.
 * 
 * @param confidences - Array of confidence values (0-1)
 * @param correctness - Array of boolean correctness values
 * @returns Meta-d' result with calibration metrics
 */
export function computeMetaDPrime(confidences: number[], correctness: boolean[]): MetaDResult {
  if (confidences.length === 0 || correctness.length === 0) {
    return { metaDPrime: 0, efficiency: 0, type1Accuracy: 0, type2Accuracy: 0, meanConfCorrect: 0, stdPooled: 0 };
  }

  const n = Math.min(confidences.length, correctness.length);
  let hits = 0;
  let falseAlarms = 0;
  let correctHigh = 0;
  let correctLow = 0;
  let highConfidence = 0;
  let lowConfidence = 0;
  let sumConfCorrect = 0;
  let correctCount = 0;

  for (let i = 0; i < n; i++) {
    const conf = confidences[i];
    const corr = correctness[i];
    if (conf >= 0.5) {
      highConfidence++;
      if (corr) correctHigh++;
    } else {
      lowConfidence++;
      if (!corr) correctLow++;
    }
    if (conf >= 0.5 && corr) hits++;
    // False alarm: high confidence when actually incorrect (signal detection theory)
    if (conf >= 0.5 && !corr) falseAlarms++;
    
    if (corr) {
      sumConfCorrect += conf;
      correctCount++;
    }
  }

  const calculator = new MetaDPrime();
  
  const dPrimeResult = calculator.calculate(
    hits,
    falseAlarms,
    highConfidence,
    lowConfidence
  );

  const type1Accuracy = highConfidence > 0 ? correctHigh / highConfidence : 0;
  const type2Accuracy = lowConfidence > 0 ? correctLow / lowConfidence : 0;
  const efficiency = (type1Accuracy + type2Accuracy) / 2;
  
  // Calculate mean confidence for correct responses
  const meanConfCorrect = correctCount > 0 ? sumConfCorrect / correctCount : 0;
  
  // Calculate standard deviation for pooled confidence
  let sumSquaredDiff = 0;
  for (let i = 0; i < n; i++) {
    const corr = correctness[i];
    const conf = confidences[i];
    const diff = conf - (corr ? meanConfCorrect : 0.5);
    sumSquaredDiff += diff * diff;
  }
  const stdPooled = n > 1 ? Math.sqrt(sumSquaredDiff / n) : 0;

  return {
    metaDPrime: dPrimeResult.dPrime,
    efficiency: Math.round(efficiency * 100) / 100,
    type1Accuracy: Math.round(type1Accuracy * 100) / 100,
    type2Accuracy: Math.round(type2Accuracy * 100) / 100,
    meanConfCorrect: Math.round(meanConfCorrect * 100) / 100,
    stdPooled: Math.round(stdPooled * 100) / 100,
  };
}
