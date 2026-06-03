/** claw-cog verification validator */
export class VerificationValidator { validate(result: { confidence: number; output: string }): { valid: boolean; issues: string[] } { const issues: string[] = []; if (result.confidence < 0.3) issues.push("Low confidence"); if (!result.output?.trim()) issues.push("Empty output"); return { valid: issues.length === 0, issues }; } }
