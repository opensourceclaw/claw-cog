import { describe, it, expect } from "vitest";
import { CogStrategy } from "../src/types";
import { STRATEGY_PROFILES, getStrategyProfile } from "../src/strategy/StrategyCatalog";

describe("StrategyCatalog", () => {
  it("has 3 strategy profiles", () => expect(Object.keys(STRATEGY_PROFILES)).toHaveLength(3));
  it("focused has correct profile", () => {
    const p = STRATEGY_PROFILES[CogStrategy.Focused];
    expect(p.strategy).toBe(CogStrategy.Focused);
    expect(p.preferredDepth).toBe(5);
  });
  it("exploratory has correct profile", () => {
    const p = STRATEGY_PROFILES[CogStrategy.Exploratory];
    expect(p.maxConcurrency).toBe(4);
  });
  it("conservative has correct profile", () => {
    const p = STRATEGY_PROFILES[CogStrategy.Conservative];
    expect(p.maxMemoryMb).toBe(128);
  });
  it("getStrategyProfile returns correct profile", () => {
    expect(getStrategyProfile(CogStrategy.Focused).preferredDepth).toBe(5);
  });
});
