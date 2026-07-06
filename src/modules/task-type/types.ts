/**
 * claw-cog v5.4.0 - Task Type Detection Types
 */

/**
 * Task types supported by the detector
 */
export enum TaskType {
  CODE_GENERATION = "code_generation",
  CODE_REVIEW = "code_review",
  ANALYSIS = "analysis",
  PLANNING = "planning",
  DEBUGGING = "debugging",
  DOCUMENTATION = "documentation",
  QUESTION = "question",
  BUG_FIX = "bug_fix",
  REFACTORING = "refactoring",
  TEST_WRITE = "test_write",
  UNKNOWN = "unknown",
}

/**
 * Detection result with confidence score
 */
export interface DetectionResult {
  type: TaskType;
  confidence: number;
  matchedPatterns: string[];
}

/**
 * Pattern for task type detection
 */
export interface TaskPattern {
  type: TaskType;
  keywords: string[];
  patterns: RegExp[];
  weight: number;
}

/**
 * Execution context for task adaptation
 */
export interface ExecutionContext {
  sessionId?: string;
  userId?: string;
  projectPath?: string;
  language?: string;
  framework?: string;
  availableTools?: string[];
  constraints?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

/**
 * Adapted context with suggestions
 */
export interface AdaptedContext {
  context: ExecutionContext;
  suggestions: string[];
  metadata: {
    complexity: number;
    estimatedDuration: number;
    requiredCapabilities: string[];
  };
}

/**
 * Memory record for context enrichment
 */
export interface MemoryRecord {
  id: string;
  content: string;
  type: string;
  timestamp: number;
  relevance?: number;
}

/**
 * Enriched context with relevant memories
 */
export interface EnrichedContext {
  context: ExecutionContext;
  relevantMemories: MemoryRecord[];
  contextHints: string[];
}

/**
 * Action recommendation
 */
export interface Action {
  type: string;
  description: string;
  priority: "low" | "medium" | "high";
  parameters?: Record<string, unknown>;
}

/**
 * TaskTypeDetector interface
 */
export interface ITaskTypeDetector {
  detect(input: string): TaskType;
  detectWithConfidence(input: string): DetectionResult;
  detectBatch(inputs: string[]): TaskType[];
}

/**
 * TaskContextAdapter interface
 */
export interface ITaskContextAdapter {
  adapt(taskType: TaskType, context: ExecutionContext): AdaptedContext;
  enrich(taskType: TaskType, memories: MemoryRecord[]): EnrichedContext;
  getRecommendedActions(taskType: TaskType): Action[];
}
