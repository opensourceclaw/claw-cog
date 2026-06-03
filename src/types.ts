/** claw-cog core types */
export type ConsciousnessLevel = "C0" | "C1" | "C2"; export interface CogMessage { role: string; content: string; timestamp: string; } export interface CogSession { id: string; startTime: string; level: ConsciousnessLevel; messages: CogMessage[]; }
