export class SelfMonitor {
  private metrics = new Map<string, number[]>();

  record(name: string, value: number): void {
    if (!this.metrics.has(name)) this.metrics.set(name, []);
    this.metrics.get(name)!.push(value);
  }

  average(name: string): number {
    const values = this.metrics.get(name);
    if (!values || values.length === 0) return 0;
    return values.reduce((s, v) => s + v, 0) / values.length;
  }
}
