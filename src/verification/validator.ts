/** claw-cog verification validator */
export interface ValidationResult { valid: boolean; score: number; issues: Array<{ severity: string; message: string }>; calibrations: { predicted: number; actual: number; error: number }; }
export class VerificationValidator { validate(result: { confidence: number; output: string }): { valid: boolean; issues: string[] } { const issues: string[] = []; if (result.confidence < 0.3) issues.push("Low confidence"); if (!result.output?.trim()) issues.push("Empty output"); return { valid: issues.length === 0, issues }; } }
