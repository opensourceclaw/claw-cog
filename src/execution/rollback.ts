/** claw-cog Execution Rollback — TS migration */
export interface RollbackPoint {
  id: string;
  label: string;
  state: Record<string, unknown>;
  timestamp: string;
}

export class ExecutionRollback {
  private points: RollbackPoint[] = [];
  private maxPoints: number;

  constructor(maxPoints = 20) {
    this.maxPoints = maxPoints;
  }

  /** Create a rollback save point */
  save(label: string, state: Record<string, unknown>): RollbackPoint {
    const point: RollbackPoint = {
      id: `rb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      state: { ...state },
      timestamp: new Date().toISOString(),
    };

    this.points.push(point);
    if (this.points.length > this.maxPoints) {
      this.points = this.points.slice(-this.maxPoints);
    }

    return point;
  }

  /** Rollback to the most recent save point */
  rollback(): RollbackPoint | null {
    if (this.points.length === 0) return null;
    const point = this.points.pop()!;
    return point;
  }

  /** Rollback to a specific labeled point */
  rollbackTo(label: string): RollbackPoint | null {
    const idx = this.points.findLastIndex((p) => p.label === label);
    if (idx < 0) return null;
    const point = this.points[idx];
    this.points = this.points.slice(0, idx);
    return point;
  }

  /** List available rollback points */
  list(): RollbackPoint[] { return [...this.points]; }

  /** Clear all rollback points */
  clear(): void { this.points = []; }

  get pointCount(): number { return this.points.length; }

  /** Check if there's any rollback point available */
  canRollback(): boolean { return this.points.length > 0; }
}
