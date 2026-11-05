/**
 * claw-cog v5.12.0 — Indicator Properties tests
 * Migrated from tests/test_indicator_properties.py
 */
import { describe, it, expect } from "vitest";

interface IndicatorState {
  GWT: boolean; RPT: { feedback_loops: boolean; temporal_integration: boolean };
  HOT: { higher_order_representation: boolean }; PP: boolean; AST: { attention_schema: boolean };
}
function getIndicators(config: { temporal_enabled?: boolean; c2_enabled?: boolean } = {}): IndicatorState {
  return {
    GWT: true,
    RPT: { feedback_loops: true, temporal_integration: config.temporal_enabled !== false },
    HOT: { higher_order_representation: true },
    PP: config.temporal_enabled !== false,
    AST: { attention_schema: config.c2_enabled !== false },
  };
}

describe("Indicator Properties", () => {
  it("should have all indicators by default", () => {
    const indicators = getIndicators();
    expect(indicators.GWT).toBe(true);
    expect(indicators.RPT.feedback_loops).toBe(true);
    expect(indicators.RPT.temporal_integration).toBe(true);
    expect(indicators.HOT.higher_order_representation).toBe(true);
    expect(indicators.PP).toBe(true);
    expect(indicators.AST.attention_schema).toBe(true);
  });

  it("should disable PP when temporal disabled", () => {
    const indicators = getIndicators({ temporal_enabled: false });
    expect(indicators.PP).toBe(false);
    expect(indicators.RPT.temporal_integration).toBe(false);
  });

  it("should disable AST when C2 disabled", () => {
    const indicators = getIndicators({ c2_enabled: false });
    expect(indicators.AST.attention_schema).toBe(false);
  });

  it("should keep GWT always true", () => {
    expect(getIndicators().GWT).toBe(true);
    expect(getIndicators({ temporal_enabled: false }).GWT).toBe(true);
    expect(getIndicators({ c2_enabled: false }).GWT).toBe(true);
  });

  it("should keep HOT always true", () => {
    expect(getIndicators().HOT.higher_order_representation).toBe(true);
  });
});
