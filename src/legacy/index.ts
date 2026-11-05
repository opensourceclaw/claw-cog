/** claw-cog legacy: self_awareness, engine, cli, goal_driven, reflective */
export class SelfAwareness { private state = "aware"; reflect(): string { return `I am ${this.state}`; } }
export class CogEngine { private modules: Array<{ name: string; fn: () => void }> = []; register(name: string, fn: () => void): void { this.modules.push({ name, fn }); } run(): void { for (const m of this.modules) m.fn(); } }
export class GoalDriven { private goals: string[] = []; set(goal: string): void { this.goals.push(goal); } current(): string | undefined { return this.goals[this.goals.length - 1]; } }
export class Reflective { private thoughts: string[] = []; think(thought: string): void { this.thoughts.push(thought); } recent(n = 5): string[] { return this.thoughts.slice(-n); } }
