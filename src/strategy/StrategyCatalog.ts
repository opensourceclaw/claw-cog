import { CogStrategy, type StrategyProfile } from "../types";

export const STRATEGY_PROFILES: Record<CogStrategy, StrategyProfile> = {
  [CogStrategy.Focused]: {
    strategy: CogStrategy.Focused,
    maxConcurrency: 2,
    maxMemoryMb: 512,
    preferredDepth: 5,
  },
  [CogStrategy.Exploratory]: {
    strategy: CogStrategy.Exploratory,
    maxConcurrency: 4,
    maxMemoryMb: 256,
    preferredDepth: 3,
  },
  [CogStrategy.Conservative]: {
    strategy: CogStrategy.Conservative,
    maxConcurrency: 1,
    maxMemoryMb: 128,
    preferredDepth: 1,
  },
};

export function getStrategyProfile(strategy: CogStrategy): StrategyProfile {
  return STRATEGY_PROFILES[strategy];
}
