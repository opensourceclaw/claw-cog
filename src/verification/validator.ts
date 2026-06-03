// claw-cog v5.2.0 — OutputValidator
export interface ValidationResult {
  valid: boolean; score: number;
  issues: Array<{ severity: "error" | "warning" | "info"; message: string }>;
  calibrations: { predicted: number; actual: number; error: number };
}
export class OutputValidator {
  private calibrations: Array<{ predicted: number; actual: number }> = [];
  validate<T>(output: T, confidence: number): ValidationResult {
    const issues: ValidationResult["issues"] = []; let score = 1.0;
    if (output === null || output === undefined) { issues.push({ severity: "error", message: "Output is null/undefined" }); score -= 0.6; }
    if (typeof output === "object" && !Array.isArray(output) && output !== null) {
      if (Object.keys(output as Record<string, unknown>).length === 0) { issues.push({ severity: "warning", message: "Output object is empty" }); score -= 0.2; }
    }
    if (typeof output === "string") {
      if (output.length === 0) { issues.push({ severity: "warning", message: "Output string is empty" }); score -= 0.3; }
      if (output.includes("undefined") || output.includes("null")) { issues.push({ severity: "warning", message: "Output contains placeholder text" }); score -= 0.1; }
    }
    this.calibrations.push({ predicted: confidence, actual: score });
    const error = Math.abs(confidence - score);
    return { valid: score >= 0.5, score: Math.max(0, Math.min(1, score)), issues, calibrations: { predicted: confidence, actual: score, error } };
  }
  getCalibrationStats(): { total: number; avgError: number; overconfidenceRate: number } {
    if (this.calibrations.length === 0) return { total: 0, avgError: 0, overconfidenceRate: 0 };
    const errors = this.calibrations.map((c) => Math.abs(c.predicted - c.actual));
    const overconfident = this.calibrations.filter((c) => c.predicted > c.actual + 0.3).length;
    return { total: this.calibrations.length, avgError: errors.reduce((s, e) => s + e, 0) / errors.length, overconfidenceRate: overconfident / this.calibrations.length };
  }
}
