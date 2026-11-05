export class AnomalyDetectorV2 {
  private mean = 0;
  private std = 0;
  private trained = false;
  private defaultThreshold = 2;

  train(values: number[]): void {
    if (values.length === 0) return;
    this.mean = values.reduce((s, v) => s + v, 0) / values.length;
    const variance =
      values.reduce((s, v) => s + (v - this.mean) ** 2, 0) / values.length;
    this.std = Math.sqrt(variance);
    this.trained = true;
  }

  isAnomaly(value: number, threshold?: number): boolean {
    if (!this.trained || this.std === 0) return false;
    const zScore = Math.abs((value - this.mean) / this.std);
    return zScore > (threshold ?? this.defaultThreshold);
  }
}
