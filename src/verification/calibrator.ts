/** claw-cog verification — Calibrator (TS migration) */
export interface CalibrationResult {
  rawConfidence: number;
  calibratedConfidence: number;
  ece: number; // Expected Calibration Error
  method: "temperature" | "platt" | "isotonic";
}

export class Calibrator {
  private temperature = 1.0;

  /** Temperature scaling calibration */
  calibrate(confidence: number, historicalAccuracy?: number): CalibrationResult {
    if (historicalAccuracy !== undefined) {
      this.temperature = this.computeTemperature(confidence, historicalAccuracy);
    }

    const calibrated = Math.min(1, Math.max(0, 1 - Math.exp(-confidence / this.temperature)));
    const ece = Math.abs(confidence - calibrated);

    return {
      rawConfidence: confidence,
      calibratedConfidence: Math.round(calibrated * 10000) / 10000,
      ece: Math.round(ece * 10000) / 10000,
      method: "temperature",
    };
  }

  private computeTemperature(confidence: number, accuracy: number): number {
    if (accuracy <= 0 || accuracy > 1) return 1.0;
    if (confidence <= 0) return 1.0;
    return -confidence / Math.log(Math.max(0.01, 1 - accuracy));
  }

  /** Update temperature from calibration data */
  updateTemperature(newTemp: number): void {
    this.temperature = Math.max(0.1, Math.min(5, newTemp));
  }
}
