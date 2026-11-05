/** claw-cog Global Workspace — GNWT Core (TS migration) */
export type Subscriber = (content: unknown) => void;

export interface WorkspaceState {
  content: unknown;
  broadcastTimeMs: number;
  subscribersNotified: number;
  integrationScore: number;
}

export interface C1Result {
  output: unknown;
  confidence: number;
  broadcastTimeMs: number;
  metadata: Record<string, unknown>;
}

export interface C2Result {
  adjustmentType: "confidence" | "threshold" | "rerank" | "filter" | "enrich";
  confidenceDelta?: number;
  newThreshold?: number;
  rerankedOutputs?: unknown;
  minConfidence?: number;
  filterReason?: string;
  annotations?: Record<string, unknown>;
}

export enum ConsciousnessLevel {
  C0_UNCONSCIOUS = "C0",
  C1_CONSCIOUS_ACCESS = "C1",
  C2_METACOGNITIVE = "C2",
}

export class GlobalWorkspace {
  private subscribers = new Map<string, Subscriber>();
  private state: WorkspaceState | null = null;
  private broadcastCount = 0;

  /** Register a module as a workspace subscriber */
  subscribe(id: string, callback: Subscriber): void {
    this.subscribers.set(id, callback);
  }

  unsubscribe(id: string): void { this.subscribers.delete(id); }

  /** Broadcast content to all subscribers */
  broadcast(content: unknown, source = "unknown"): WorkspaceState {
    const startTime = Date.now();
    let notified = 0;

    for (const [id, cb] of this.subscribers) {
      try {
        cb(content);
        notified++;
      } catch { /* subscriber errors don't stop broadcast */ }
    }

    this.broadcastCount++;
    this.state = {
      content,
      broadcastTimeMs: Date.now() - startTime,
      subscribersNotified: notified,
      integrationScore: notified / Math.max(1, this.subscribers.size),
    };

    return this.state;
  }

  /** Get current workspace state */
  getState(): WorkspaceState | null { return this.state; }

  get subscriberCount(): number { return this.subscribers.size; }

  get totalBroadcasts(): number { return this.broadcastCount; }
}
