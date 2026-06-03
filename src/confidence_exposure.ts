/** claw-cog confidence exposure — TS migration */
export interface ConfidenceExposure {
  raw: number;
  calibrated: number;
  ece: number;
  method: string;
  layer: "C0" | "C1" | "C2";
}

export class ConfidenceExposer {
  private exposures: ConfidenceExposure[] = [];

  /** Expose confidence data for transparency */
  expose(raw: number, calibrated: number, layer: ConfidenceExposure["layer"] = "C1"): ConfidenceExposure {
    const ece = Math.abs(raw - calibrated);
    const exp: ConfidenceExposure = {
      raw: Math.round(raw * 1000) / 1000,
      calibrated: Math.round(calibrated * 1000) / 1000,
      ece: Math.round(ece * 1000) / 1000,
      method: "temperature_scaling",
      layer,
    };

    this.exposures.push(exp);
    if (this.exposures.length > 1000) {
      this.exposures = this.exposures.slice(-1000);
    }

    return exp;
  }

  /** Get average ECE (Expected Calibration Error) */
  averageECE(): number {
    if (this.exposures.length === 0) return 0;
    const sum = this.exposures.reduce((s, e) => s + e.ece, 0);
    return Math.round((sum / this.exposures.length) * 1000) / 1000;
  }

  /** Check if calibration is within acceptable range */
  isWellCalibrated(maxECE = 0.15): boolean {
    return this.averageECE() <= maxECE;
  }

  reset(): void { this.exposures = []; }
}
