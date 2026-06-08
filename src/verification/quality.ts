/** claw-cog verification quality */
export interface QualityMetrics { completeness: number; coherence: number; relevance: number; overall: number; }
export class QualityChecker { assess(output: string): { score: number; issues: string[] } { const issues: string[] = []; if (output.length < 10) issues.push("Too short"); if (output.length > 10000) issues.push("Too long"); if (/error|fail|bug/i.test(output)) issues.push("Contains error terms"); const score = Math.max(0, 1 - issues.length * 0.3); return { score: Math.round(score * 100) / 100, issues }; } }
