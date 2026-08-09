/**
 * claw-cog v6.2.0 — StatePublisher
 * Publishes cognitive state changes to external subscribers.
 */

import type { CognitiveSnapshot } from "./state-snapshot.js";

export type SnapshotSubscriber = (snapshot: CognitiveSnapshot) => void;

export class StatePublisher {
  private subscribers = new Map<string, SnapshotSubscriber>();

  subscribe(id: string, callback: SnapshotSubscriber): void {
    this.subscribers.set(id, callback);
  }

  unsubscribe(id: string): void {
    this.subscribers.delete(id);
  }

  publish(snapshot: CognitiveSnapshot): void {
    for (const [id, callback] of this.subscribers) {
      try {
        callback(snapshot);
      } catch {
        console.error(`StatePublisher: subscriber "${id}" failed`);
      }
    }
  }

  get subscriberCount(): number {
    return this.subscribers.size;
  }
}
