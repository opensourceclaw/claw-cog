/**
 * claw-cog v5.4.0 - Task Type Detection Patterns
 */

import { TaskType, type TaskPattern } from "./types";

/**
 * Default patterns for task type detection
 */
export const DEFAULT_TASK_PATTERNS: TaskPattern[] = [
  // Code Generation
  {
    type: TaskType.CODE_GENERATION,
    keywords: [
      "create", "write", "implement", "build", "develop", "generate",
      "add", "make", "construct", "produce", "code", "function", "class", "module",
    ],
    patterns: [
      /\b(create|write|implement|build|develop|generate)\s+(a\s+)?(function|class|module|component|feature|api)/i,
      /\badd\s+(new\s+)?(function|class|method|feature)/i,
      /\bwrite\s+(code|a\s+function|a\s+class)/i,
      /\bimplement\s+(the\s+)?(feature|logic|function)/i,
    ],
    weight: 1.0,
  },

  // Code Review
  {
    type: TaskType.CODE_REVIEW,
    keywords: [
      "review", "check", "audit", "examine", "inspect", "analyze code",
      "code review", "pull request", "pr review", "feedback",
    ],
    patterns: [
      /\b(review|check|audit|examine)\s+(the\s+)?(code|pr|pull request|changes)/i,
      /\bcode\s+review/i,
      /\bpull\s+request\s+review/i,
      /\bpr\s+review/i,
      /\bprovide\s+feedback\s+on\s+(the\s+)?code/i,
    ],
    weight: 1.0,
  },

  // Analysis
  {
    type: TaskType.ANALYSIS,
    keywords: [
      "analyze", "analyse", "examine", "investigate", "study", "understand",
      "explain", "clarify", "explore", "assess", "evaluate",
    ],
    patterns: [
      /\b(analyze|analyse|examine|investigate|study)\s+(the\s+)?(code|system|problem|issue)/i,
      /\b(what|how|why)\s+(does|is|are)\s+(this|the)/i,
      /\bexplain\s+(how|why|what)/i,
      /\bhelp\s+me\s+understand/i,
    ],
    weight: 0.9,
  },

  // Planning
  {
    type: TaskType.PLANNING,
    keywords: [
      "plan", "design", "architecture", "roadmap", "strategy", "approach",
      "outline", "structure", "organize", "blueprint",
    ],
    patterns: [
      /\b(plan|design)\s+(the\s+)?(architecture|system|approach|solution)/i,
      /\bcreate\s+(a\s+)?(plan|design|roadmap)/i,
      /\barchitecture\s+(design|review)/i,
      /\bhow\s+(should|would|could)\s+(we|I)\s+(implement|build|approach)/i,
    ],
    weight: 0.9,
  },

  // Debugging
  {
    type: TaskType.DEBUGGING,
    keywords: [
      "debug", "error", "exception", "traceback", "fix error", "solve error",
      "not working", "crash", "failure", "issue", "problem",
    ],
    patterns: [
      /\bdebug\s+(the\s+)?(error|issue|problem)/i,
      /\b(error|exception|traceback)\s*:/i,
      /\bfix\s+(the\s+)?(error|bug|issue)/i,
      /\b(not\s+working|doesn't\s+work|crashes?)/i,
      /\bwhy\s+is\s+(this|it)\s+(not\s+working|failing|crashing)/i,
    ],
    weight: 1.0,
  },

  // Documentation
  {
    type: TaskType.DOCUMENTATION,
    keywords: [
      "document", "document", "readme", "docs", "documentation", "comment",
      "describe", "explain", "guide", "tutorial",
    ],
    patterns: [
      /\b(create|write|update|add)\s+(the\s+)?(documentation|docs|readme)/i,
      /\bdocument\s+(the\s+)?(code|api|function)/i,
      /\badd\s+(comments|documentation)/i,
      /\bwrite\s+(a\s+)?(guide|tutorial)/i,
    ],
    weight: 0.9,
  },

  // Question - higher weight for pure questions
  {
    type: TaskType.QUESTION,
    keywords: [
      "what is", "how do", "why is", "when is", "where is", "which is",
      "tell me", "show me", "can you", "could you", "explain to me",
    ],
    patterns: [
      /^what\s+is\b/i,
      /^how\s+do\b/i,
      /^why\s+(is|are|do|does)\b/i,
      /^when\s+(is|are|do|does)\b/i,
      /^where\s+(is|are|do|does)\b/i,
      /^which\s+(is|are)\b/i,
      /\b(tell|show)\s+me\b/i,
      /\bcan\s+you\s+(explain|tell|show)/i,
      /\bcould\s+you\s+(explain|tell|show)/i,
    ],
    weight: 1.2,
  },

  // Bug Fix
  {
    type: TaskType.BUG_FIX,
    keywords: [
      "bug", "fix", "issue", "patch", "resolve", "correct",
      "defect", "problem", "broken", "fault", "vulnerability",
    ],
    patterns: [
      /\bfix\s+(the\s+)?(bug|issue|problem|defect)/i,
      /\bbug\s+(report|fix)/i,
      /\bresolve\s+(the\s+)?(issue|bug|problem)/i,
      /\bpatch\s+(the\s+)?(bug|issue|vulnerability)/i,
      /\b(broken|not\s+working)\s+(in|on|with)/i,
      /\bsecurity\s+vulnerability/i,
    ],
    weight: 1.0,
  },

  // Refactoring
  {
    type: TaskType.REFACTORING,
    keywords: [
      "refactor", "restructure", "reorganize", "clean up", "improve",
      "optimize", "simplify", "rearchitect", "modernize",
    ],
    patterns: [
      /\brefactor\s+(the\s+)?(code|function|class|module|authentication)/i,
      /\b(clean\s+up|restructure|reorganize)\s+(the\s+)?(code|module)/i,
      /\bimprove\s+(the\s+)?(code|structure|performance)/i,
      /\boptimize\s+(the\s+)?(code|performance|algorithm|database)/i,
      /\bsimplify\s+(the\s+)?(code|logic)/i,
    ],
    weight: 1.0,
  },

  // Test Write
  {
    type: TaskType.TEST_WRITE,
    keywords: [
      "test", "unit test", "integration test", "spec", "testing",
      "coverage", "assert", "mock",
    ],
    patterns: [
      /\b(write|create|add)\s+(a\s+)?(test|unit\s+test|integration\s+test)/i,
      /\btest\s+(the\s+)?(function|class|module|api)/i,
      /\b(increase|improve)\s+(test\s+)?coverage/i,
      /\btesting\s+(for|the)/i,
    ],
    weight: 1.0,
  },
];

/**
 * Get patterns for a specific task type
 */
export function getPatternsForType(type: TaskType): TaskPattern[] {
  return DEFAULT_TASK_PATTERNS.filter((p) => p.type === type);
}

/**
 * Get all task types
 */
export function getAllTaskTypes(): TaskType[] {
  return Object.values(TaskType);
}
