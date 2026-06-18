export interface Goal {
  id: string;
  description: string;
  progress: number;
}

export class GoalTracker {
  private goals = new Map<string, Goal>();

  add(id: string, description: string): void {
    this.goals.set(id, { id, description, progress: 0 });
  }

  update(id: string, progress: number): void {
    const goal = this.goals.get(id);
    if (!goal) return;
    goal.progress = Math.max(0, Math.min(1, progress));
  }

  active(): Goal[] {
    return [...this.goals.values()].filter((g) => g.progress < 1);
  }
}
