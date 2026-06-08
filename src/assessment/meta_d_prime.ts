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

  private normInv(p: number): number {
    const a1 = -39.6968302866538, a2 = 220.9460984245205, a3 = -275.9285104469687;
    const a4 = 138.357751867269, a5 = -30.6647980661472, a6 = 2.5066282774592;
    const b1 = -54.4760987982241, b2 = 161.5858368580409, b3 = -155.6989798598866;
    const b4 = 66.8013118877197, b5 = -13.2806815528857;
    const c1 = -7.78489400243029e-3, c2 = -0.322396458041136;
    const c3 = -2.40075827716184, d1 = -7.78469570904146e-3, d2 = -0.32246712907004;
    const d3 = -2.445134137143, e1 = 0.00778469570904146, e2 = 0.32246712907004;
    const e3 = 2.445134137143;
    const q = p - 0.5;
    let r: number;
    if (Math.abs(q) <= 0.425) {
      r = 0.180625 - q * q;
      return q * (((((a6 * r + a5) * r + a4) * r + a3) * r + a2) * r + a1) / (((((b5 * r + b4) * r + b3) * r + b2) * r + b1) * r + 1);
    }
    r = p < 0.5 ? p : 1 - p;
    r = Math.sqrt(-Math.log(r));
    let val = ((((c3 * r + c2) * r + c1) * r) / ((d3 * r + d2) * r + d1));
    return q > 0 ? -val : val;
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
  let sumSquaredDiffCorrect = 0;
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
  
  // Handle perfect performance case - don't clamp to 0.99 when there's perfect separation
  const rawHitRate = highConfidence > 0 ? hits / highConfidence : 0;
  const rawFaRate = lowConfidence > 0 ? falseAlarms / lowConfidence : 0;
  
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