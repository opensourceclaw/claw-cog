/**
 * claw-cog v5.12.0 — Bridge tests
 * Migrated from tests/test_bridge.py (Adapted for TypeScript API)
 */
import { describe, it, expect, beforeEach } from "vitest";
import { CogBridge } from "../src/bridge";

describe("CogBridge", () => {
  let bridge: CogBridge;

  beforeEach(() => { bridge = new CogBridge(); });

  it("should initialize", () => {
    expect(bridge).toBeDefined();
  });

  it("should register handlers", () => {
    const handler = async (params: Record<string, unknown>) => {
      return { result: params.input };
    };
    bridge.register("test_method", handler);
    // Registration doesn't throw
    expect(true).toBe(true);
  });

  it("should handle valid request", async () => {
    bridge.register("echo", async (params) => params);
    const response = await bridge.handle(JSON.stringify({
      method: "echo",
      params: { message: "hello" }
    }));
    const parsed = JSON.parse(response);
    expect(parsed.result).toEqual({ message: "hello" });
  });

  it("should handle unknown method", async () => {
    const response = await bridge.handle(JSON.stringify({
      method: "nonexistent",
      params: {}
    }));
    const parsed = JSON.parse(response);
    expect(parsed.error).toBeDefined();
  });

  it("should handle invalid JSON", async () => {
    const response = await bridge.handle("invalid json");
    const parsed = JSON.parse(response);
    expect(parsed.error).toBeDefined();
  });

  it("should handle missing method", async () => {
    const response = await bridge.handle(JSON.stringify({ params: {} }));
    const parsed = JSON.parse(response);
    expect(parsed.error).toBeDefined();
  });

  it("should handle empty request", async () => {
    const response = await bridge.handle("");
    const parsed = JSON.parse(response);
    expect(parsed.error).toBeDefined();
  });
});
