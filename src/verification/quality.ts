// claw-cog v5.2.0 — QualityAssessor
export interface QualityMetrics { completeness: number; coherence: number; relevance: number; overall: number; }
export class QualityAssessor {
  assess(output: unknown, context?: string): QualityMetrics {
    let completeness = 0.5, coherence = 0.5, relevance = 0.5;
    if (output === null || output === undefined) return { completeness: 0, coherence: 0, relevance: 0, overall: 0 };
    if (typeof output === "string") {
      completeness = Math.min(1, output.length / 500);
      coherence = output.includes(".") ? 0.7 : 0.3;
      if (context) {
        const ctxWords = context.toLowerCase().split(/\s+/);
        const outWords = output.toLowerCase().split(/\s+/);
        const overlap = outWords.filter((w) => ctxWords.includes(w)).length;
        relevance = Math.min(1, overlap / Math.max(1, ctxWords.length) * 5);
      }
    } else if (typeof output === "object" && !Array.isArray(output)) {
      const keys = Object.keys(output as Record<string, unknown>);
      completeness = Math.min(1, keys.length / 5);
      coherence = keys.length > 1 ? 0.8 : 0.4;
    }
    return { completeness, coherence, relevance, overall: (completeness + coherence + relevance) / 3 };
  }
}
