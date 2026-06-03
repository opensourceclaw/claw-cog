import { describe, it, expect } from "vitest";
import { GlobalWorkspace } from "../src/core/workspace";
import { mergeConfig } from "../src/config/defaults";

describe("GlobalWorkspace", () => {
  it("broadcasts to subscribers", () => {
    const ws = new GlobalWorkspace();
    let received: unknown = null;
    ws.subscribe("test", (c) => { received = c; });
    ws.broadcast({ value: 42 });
    expect(received).toEqual({ value: 42 });
  });
});

describe("mergeConfig", () => {
  it("defaults", () => { expect(mergeConfig().c0.threshold).toBe(0.3); });
  it("overrides", () => { expect(mergeConfig({ c0: { threshold: 0.7 } }).c0.threshold).toBe(0.7); });
});
