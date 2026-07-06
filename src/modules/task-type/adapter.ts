/**
 * claw-cog v5.4.0 - Task Context Adapter
 */

import {
  TaskType,
  type ExecutionContext,
  type AdaptedContext,
  type EnrichedContext,
  type MemoryRecord,
  type Action,
  type ITaskContextAdapter,
} from "./types";

/**
 * Task-specific configuration for context adaptation
 */
interface TaskConfig {
  complexity: number;
  estimatedDuration: number; // in seconds
  requiredCapabilities: string[];
  suggestions: string[];
  actions: Action[];
}

/**
 * Default configurations for each task type
 */
const TASK_CONFIGS: Record<TaskType, TaskConfig> = {
  [TaskType.CODE_GENERATION]: {
    complexity: 0.7,
    estimatedDuration: 300,
    requiredCapabilities: ["code_generation", "syntax_awareness"],
    suggestions: [
      "Consider adding unit tests for the new code",
      "Review the generated code for edge cases",
      "Check for potential security issues",
    ],
    actions: [
      {
        type: "generate_code",
        description: "Generate code based on requirements",
        priority: "high",
      },
      {
        type: "review_generated",
        description: "Review generated code for quality",
        priority: "medium",
      },
    ],
  },

  [TaskType.CODE_REVIEW]: {
    complexity: 0.5,
    estimatedDuration: 180,
    requiredCapabilities: ["code_analysis", "best_practices"],
    suggestions: [
      "Focus on security vulnerabilities",
      "Check for code style consistency",
      "Verify error handling",
    ],
    actions: [
      {
        type: "analyze_code",
        description: "Analyze code for issues",
        priority: "high",
      },
      {
        type: "provide_feedback",
        description: "Provide review feedback",
        priority: "high",
      },
    ],
  },

  [TaskType.ANALYSIS]: {
    complexity: 0.6,
    estimatedDuration: 240,
    requiredCapabilities: ["code_analysis", "explanation"],
    suggestions: [
      "Break down complex logic",
      "Identify key components",
      "Provide clear explanations",
    ],
    actions: [
      {
        type: "analyze",
        description: "Analyze the code or system",
        priority: "high",
      },
      {
        type: "explain",
        description: "Explain findings",
        priority: "medium",
      },
    ],
  },

  [TaskType.PLANNING]: {
    complexity: 0.8,
    estimatedDuration: 600,
    requiredCapabilities: ["architecture", "planning"],
    suggestions: [
      "Consider scalability",
      "Think about maintainability",
      "Document decisions",
    ],
    actions: [
      {
        type: "create_plan",
        description: "Create implementation plan",
        priority: "high",
      },
      {
        type: "review_plan",
        description: "Review and refine plan",
        priority: "medium",
      },
    ],
  },

  [TaskType.DEBUGGING]: {
    complexity: 0.7,
    estimatedDuration: 360,
    requiredCapabilities: ["debugging", "error_analysis"],
    suggestions: [
      "Check error messages and stack traces",
      "Review recent changes",
      "Use debugging tools",
    ],
    actions: [
      {
        type: "analyze_error",
        description: "Analyze the error",
        priority: "high",
      },
      {
        type: "identify_cause",
        description: "Identify root cause",
        priority: "high",
      },
      {
        type: "suggest_fix",
        description: "Suggest fix",
        priority: "medium",
      },
    ],
  },

  [TaskType.DOCUMENTATION]: {
    complexity: 0.4,
    estimatedDuration: 120,
    requiredCapabilities: ["documentation", "writing"],
    suggestions: [
      "Use clear and concise language",
      "Include code examples",
      "Follow documentation standards",
    ],
    actions: [
      {
        type: "generate_docs",
        description: "Generate documentation",
        priority: "high",
      },
      {
        type: "review_docs",
        description: "Review documentation quality",
        priority: "medium",
      },
    ],
  },

  [TaskType.QUESTION]: {
    complexity: 0.3,
    estimatedDuration: 60,
    requiredCapabilities: ["knowledge", "explanation"],
    suggestions: [
      "Provide clear and accurate answers",
      "Include examples when helpful",
      "Suggest related topics",
    ],
    actions: [
      {
        type: "answer",
        description: "Answer the question",
        priority: "high",
      },
    ],
  },

  [TaskType.BUG_FIX]: {
    complexity: 0.7,
    estimatedDuration: 300,
    requiredCapabilities: ["debugging", "code_modification"],
    suggestions: [
      "Understand the bug before fixing",
      "Write tests to prevent regression",
      "Document the fix",
    ],
    actions: [
      {
        type: "analyze_bug",
        description: "Analyze the bug",
        priority: "high",
      },
      {
        type: "implement_fix",
        description: "Implement the fix",
        priority: "high",
      },
      {
        type: "verify_fix",
        description: "Verify the fix works",
        priority: "high",
      },
    ],
  },

  [TaskType.REFACTORING]: {
    complexity: 0.6,
    estimatedDuration: 240,
    requiredCapabilities: ["code_refactoring", "pattern_recognition"],
    suggestions: [
      "Preserve existing functionality",
      "Run tests after refactoring",
      "Make incremental changes",
    ],
    actions: [
      {
        type: "analyze_structure",
        description: "Analyze code structure",
        priority: "high",
      },
      {
        type: "refactor",
        description: "Apply refactoring",
        priority: "high",
      },
      {
        type: "verify_behavior",
        description: "Verify behavior unchanged",
        priority: "high",
      },
    ],
  },

  [TaskType.TEST_WRITE]: {
    complexity: 0.5,
    estimatedDuration: 180,
    requiredCapabilities: ["testing", "test_framework"],
    suggestions: [
      "Cover edge cases",
      "Use descriptive test names",
      "Follow test patterns",
    ],
    actions: [
      {
        type: "analyze_code",
        description: "Analyze code to test",
        priority: "high",
      },
      {
        type: "write_tests",
        description: "Write tests",
        priority: "high",
      },
    ],
  },

  [TaskType.UNKNOWN]: {
    complexity: 0.5,
    estimatedDuration: 120,
    requiredCapabilities: [],
    suggestions: ["Provide more context for better assistance"],
    actions: [],
  },
};

/**
 * TaskContextAdapter - Adapts context based on task type
 */
export class TaskContextAdapter implements ITaskContextAdapter {
  /**
   * Adapt execution context for a specific task type
   */
  adapt(taskType: TaskType, context: ExecutionContext): AdaptedContext {
    const config = TASK_CONFIGS[taskType] ?? TASK_CONFIGS[TaskType.UNKNOWN];

    return {
      context: {
        ...context,
        metadata: {
          ...context.metadata,
          taskType,
          adaptedAt: new Date().toISOString(),
        },
      },
      suggestions: config.suggestions,
      metadata: {
        complexity: config.complexity,
        estimatedDuration: config.estimatedDuration,
        requiredCapabilities: config.requiredCapabilities,
      },
    };
  }

  /**
   * Enrich context with relevant memories
   */
  enrich(taskType: TaskType, memories: MemoryRecord[]): EnrichedContext {
    const config = TASK_CONFIGS[taskType] ?? TASK_CONFIGS[TaskType.UNKNOWN];

    // Filter memories by relevance to task type
    const relevantMemories = memories
      .filter((m) => this.isRelevantToTaskType(m, taskType))
      .sort((a, b) => (b.relevance ?? 0) - (a.relevance ?? 0))
      .slice(0, 5);

    // Generate context hints based on memories
    const contextHints = relevantMemories.map(
      (m) => `Related ${m.type}: ${m.content.slice(0, 100)}...`
    );

    // Add task-specific hints
    contextHints.push(...config.suggestions);

    return {
      context: {
        metadata: {
          taskType,
          enrichedAt: new Date().toISOString(),
          memoryCount: relevantMemories.length,
        },
      },
      relevantMemories,
      contextHints,
    };
  }

  /**
   * Get recommended actions for a task type
   */
  getRecommendedActions(taskType: TaskType): Action[] {
    const config = TASK_CONFIGS[taskType] ?? TASK_CONFIGS[TaskType.UNKNOWN];
    return config.actions;
  }

  /**
   * Check if a memory is relevant to a task type
   */
  private isRelevantToTaskType(memory: MemoryRecord, taskType: TaskType): boolean {
    const typeKeywords: Record<TaskType, string[]> = {
      [TaskType.CODE_GENERATION]: ["code", "function", "class", "implementation"],
      [TaskType.CODE_REVIEW]: ["review", "feedback", "quality", "style"],
      [TaskType.ANALYSIS]: ["analysis", "explanation", "understanding"],
      [TaskType.PLANNING]: ["plan", "design", "architecture", "roadmap"],
      [TaskType.DEBUGGING]: ["bug", "error", "debug", "fix"],
      [TaskType.DOCUMENTATION]: ["doc", "readme", "comment", "guide"],
      [TaskType.QUESTION]: ["question", "answer", "help"],
      [TaskType.BUG_FIX]: ["bug", "fix", "issue", "patch"],
      [TaskType.REFACTORING]: ["refactor", "clean", "improve", "optimize"],
      [TaskType.TEST_WRITE]: ["test", "spec", "coverage", "assert"],
      [TaskType.UNKNOWN]: [],
    };

    const keywords = typeKeywords[taskType] ?? [];
    const content = memory.content.toLowerCase();

    return keywords.some((kw) => content.includes(kw));
  }

  /**
   * Get task configuration
   */
  getTaskConfig(taskType: TaskType): TaskConfig {
    return TASK_CONFIGS[taskType] ?? TASK_CONFIGS[TaskType.UNKNOWN];
  }
}

/**
 * Default adapter instance
 */
export const defaultAdapter = new TaskContextAdapter();
