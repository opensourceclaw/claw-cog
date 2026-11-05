import type { ABResult } from "../types.js";

export class ABEvaluator {
  private control = { scores: [] as number[] };
  private treatment = { scores: [] as number[] };
  private counter = 0;

  assignGroup(): "control" | "treatment" {
    return this.counter++ % 2 === 0 ? "control" : "treatment";
  }

  recordResult(group: string, score: number): void {
    if (group === "control") this.control.scores.push(score);
    else this.treatment.scores.push(score);
  }

  compare(): ABResult {
    const cAvg = this.control.scores.length > 0 ? this.control.scores.reduce((a, b) => a + b, 0) / this.control.scores.length : 0;
    const tAvg = this.treatment.scores.length > 0 ? this.treatment.scores.reduce((a, b) => a + b, 0) / this.treatment.scores.length : 0;
    const diff = Math.abs(tAvg - cAvg);
    const sampleSize = this.control.scores.length + this.treatment.scores.length;
    const confidence = sampleSize >= 10 ? Math.min(diff * 10, 0.95) : 0.5;
    const winner = diff < 0.05 ? "inconclusive" : tAvg > cAvg ? "treatment" : "control";
    return { control: { avgScore: cAvg, count: this.control.scores.length }, treatment: { avgScore: tAvg, count: this.treatment.scores.length }, winner, confidence, sampleSize };
  }
}
