/**
 * claw-cog v5.4.0 - Task Type Detection Module
 *
 * Provides task type detection and context adaptation capabilities.
 */

// Types
export {
  TaskType,
  type DetectionResult,
  type TaskPattern,
  type ExecutionContext,
  type AdaptedContext,
  type MemoryRecord,
  type EnrichedContext,
  type Action,
  type ITaskTypeDetector,
  type ITaskContextAdapter,
} from "./types";

// Patterns
export {
  DEFAULT_TASK_PATTERNS,
  getPatternsForType,
  getAllTaskTypes,
} from "./patterns";

// Detector
export { TaskTypeDetector, defaultDetector } from "./detector";

// Adapter
export { TaskContextAdapter, defaultAdapter } from "./adapter";
