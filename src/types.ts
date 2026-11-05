/** claw-cog core types */
export type ConsciousnessLevel = "C0" | "C1" | "C2";
export interface CogMessage { role: string; content: string; timestamp: string; }
export interface CogSession { id: string; startTime: string; level: ConsciousnessLevel; messages: CogMessage[]; }

export type GovernanceDecision = { allowed: boolean; reason: string; risk: "low" | "medium" | "high"; layer: number; };
export type ClawMemBridge = { search: (query: string, limit: number) => Array<Record<string, unknown>>; };
export type ConsciousnessState = { gnwtEnabled: boolean; metaDEnabled: boolean; temporalEnabled: boolean; confidenceThreshold: number; currentLayer: number; };
export type MetaDReport = { metaDPrime: number; meanConfidence: number; confidenceVariance: number; type1Accuracy: number; calibrationScore: number; };
export type TemporalState = { sessionStart: number; sessionElapsedMs: number; temporalAwareness: string; dayProgress: number; };

// v6.4.0: Adaptive Cognitive Strategies
export enum CogStrategy {
  Focused = "focused",
  Exploratory = "exploratory",
  Conservative = "conservative",
}

export type TaskType = "code_analysis" | "conversation" | "reflection";
export type LoadLevel = "low" | "medium" | "high" | "critical";

export interface StrategyProfile {
  strategy: CogStrategy;
  maxConcurrency: number;
  maxMemoryMb: number;
  preferredDepth: number;
}

export interface StrategyInput {
  taskType: TaskType;
  loadLevel: LoadLevel;
  currentMemoryMb: number;
}

export interface StrategyOutput {
  selectedStrategy: CogStrategy;
  profile: StrategyProfile;
  confidence: number;
}

export interface StrategyFeedbackEntry {
  strategy: CogStrategy;
  taskType: TaskType;
  loadLevel: LoadLevel;
  metrics: {
    latencyMs: number;
    precision?: number;
    memoryUsedMb: number;
  };
  timestamp: number;
}

// v6.5.0: A/B Evaluation + Decision Quality

export interface ABResult {
  control: { avgScore: number; count: number };
  treatment: { avgScore: number; count: number };
  winner: "control" | "treatment" | "inconclusive";
  confidence: number;
  sampleSize: number;
}

export interface DecisionEntry {
  timestamp: number;
  strategy: CogStrategy;
  decisionType: string;
  outcome: "passed" | "failed" | "needs_fix";
  reviewPassed: boolean;
  correctionsNeeded: number;
}

export interface DashboardExport {
  version: string;
  generatedAt: number;
  strategyStats: Record<CogStrategy, { avgLatency: number; avgMemory: number; count: number }>;
  abComparison: ABResult | null;
  decisionQuality: { score: number; history: DecisionEntry[] };
  weightEvolution: Record<TaskType, Record<LoadLevel, Record<CogStrategy, number>>>;
}

// v6.5.0: A/B Evaluation + Decision Quality

export interface ABResult {
  control: { avgScore: number; count: number };
  treatment: { avgScore: number; count: number };
  winner: "control" | "treatment" | "inconclusive";
  confidence: number;
  sampleSize: number;
}

export interface DecisionEntry {
  timestamp: number;
  strategy: CogStrategy;
  decisionType: string;
  outcome: "passed" | "failed" | "needs_fix";
  reviewPassed: boolean;
  correctionsNeeded: number;
}

export interface DashboardExport {
  version: string;
  generatedAt: number;
  strategyStats: Record<CogStrategy, { avgLatency: number; avgMemory: number; count: number }>;
  abComparison: ABResult | null;
  decisionQuality: { score: number; history: DecisionEntry[] };
  weightEvolution: Record<TaskType, Record<LoadLevel, Record<CogStrategy, number>>>;
}
