export class IntentionBuffer {
  private queue: string[] = [];
  private readonly maxSize = 20;

  push(intention: string): void {
    this.queue.push(intention);
    while (this.queue.length > this.maxSize) this.queue.shift();
  }

  pop(): string | undefined {
    return this.queue.shift();
  }

  peek(): string | undefined {
    return this.queue[0];
  }
}
