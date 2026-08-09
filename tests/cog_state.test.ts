/**
 * claw-cog v6.2.0 — cog_state tool tests
 */

import { describe, it, expect, vi } from "vitest";
import { ConsciousAgent } from "../src/core/agent.js";
import { StateSnapshot } from "../src/visualization/state-snapshot.js";
import { StateHistory } from "../src/visualization/state-history.js";
import { StatePublisher } from "../src/visualization/state-publisher.js";
import { cogState } from "../src/tools/cog_state.js";

describe("cogState tool", () => {
  it("returns snapshot with timestamp", async () => {
    const agent = new ConsciousAgent();
    agent.process("urgent question about error");
    const snapshot = new StateSnapshot(agent);
    const history = new StateHistory();
    const publisher = new StatePublisher();

    const result = await cogState(snapshot, history, publisher);
    expect(result.snapshot).toBeDefined();
    expect(result.timestamp).toBeGreaterThan(0);
  });

  it("records to history", async () => {
    const agent = new ConsciousAgent();
    agent.process("urgent question about error");
    const snapshot = new StateSnapshot(agent);
    const history = new StateHistory();
    const publisher = new StatePublisher();

    await cogState(snapshot, history, publisher);
    expect(history.query().length).toBe(1);
  });

  it("publishes to subscribers", async () => {
    const agent = new ConsciousAgent();
    agent.process("urgent question about error");
    const snapshot = new StateSnapshot(agent);
    const history = new StateHistory();
    const publisher = new StatePublisher();
    const sub = vi.fn();
    publisher.subscribe("test", sub);

    await cogState(snapshot, history, publisher);
    expect(sub).toHaveBeenCalledTimes(1);
  });

  it("returns valid output when agent has not processed yet", async () => {
    const agent = new ConsciousAgent();
    const snapshot = new StateSnapshot(agent);
    const history = new StateHistory();
    const publisher = new StatePublisher();

    const result = await cogState(snapshot, history, publisher);
    expect(result.snapshot).toBeDefined();
    expect(result.snapshot.c0.patterns).toEqual([]);
    expect(result.snapshot.consciousnessLevel).toBe("C0");
    expect(result.timestamp).toBeGreaterThan(0);
  });
});
