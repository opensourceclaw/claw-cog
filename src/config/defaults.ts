/** claw-cog default configuration — TS migration */
export interface CogConfig {
  // C0 Unconscious layer
  c0: {
    threshold: number;
    maxParallel: number;
  };
  // C1 Conscious Access layer
  c1: {
    confidenceThreshold: number;
    broadcastTimeoutMs: number;
    maxSubscribers: number;
  };
  // C2 Metacognitive layer
  c2: {
    adjustmentMode: "strict" | "adaptive" | "disabled";
    metaConfidenceThreshold: number;
    calibrationEnabled: boolean;
  };
  // Governance
  governance: {
    safetyBoundaryEnabled: boolean;
    inputFilterEnabled: boolean;
    auditEnabled: boolean;
    maxInputLength: number;
  };
}

export const DEFAULT_CONFIG: CogConfig = {
  c0: { threshold: 0.3, maxParallel: 5 },
  c1: { confidenceThreshold: 0.5, broadcastTimeoutMs: 1000, maxSubscribers: 20 },
  c2: { adjustmentMode: "adaptive", metaConfidenceThreshold: 0.6, calibrationEnabled: true },
  governance: { safetyBoundaryEnabled: true, inputFilterEnabled: true, auditEnabled: true, maxInputLength: 50000 },
};

/** Merge user config with defaults */
export function mergeConfig(overrides: Partial<CogConfig> = {}): CogConfig {
  return {
    c0: { ...DEFAULT_CONFIG.c0, ...overrides.c0 },
    c1: { ...DEFAULT_CONFIG.c1, ...overrides.c1 },
    c2: { ...DEFAULT_CONFIG.c2, ...overrides.c2 },
    governance: { ...DEFAULT_CONFIG.governance, ...overrides.governance },
  };
}
