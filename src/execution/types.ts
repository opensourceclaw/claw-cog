// claw-cog v5.2.0 — Execution types
export type ExecutionStatus = "pending" | "running" | "completed" | "failed" | "rolled_back";
export interface ExecutionContext {
  actionId: string; actionType: string; params: Record<string, unknown>;
  createdAt: number; status: ExecutionStatus; trace: string[];
}
export interface ActionResult {
  actionId: string; success: boolean; output?: unknown;
  error?: string; durationMs: number; metadata: Record<string, unknown>;
}
