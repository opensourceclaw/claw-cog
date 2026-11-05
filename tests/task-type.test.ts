/**
 * claw-cog v5.4.0 - Task Type Detection Tests
 */

import { describe, it, expect } from "vitest";
import {
  TaskType,
  TaskTypeDetector,
  TaskContextAdapter,
  DEFAULT_TASK_PATTERNS,
  getAllTaskTypes,
} from "../src/modules/task-type";

describe("TaskTypeDetector", () => {
  const detector = new TaskTypeDetector();

  describe("detect()", () => {
    it("detects code generation tasks", () => {
      expect(detector.detect("Create a function to validate email")).toBe(
        TaskType.CODE_GENERATION
      );
      expect(detector.detect("Write a class for user management")).toBe(
        TaskType.CODE_GENERATION
      );
      expect(detector.detect("Implement the feature for authentication")).toBe(
        TaskType.CODE_GENERATION
      );
    });

    it("detects code review tasks", () => {
      expect(detector.detect("Review the code for security issues")).toBe(
        TaskType.CODE_REVIEW
      );
      expect(detector.detect("Code review for the pull request")).toBe(
        TaskType.CODE_REVIEW
      );
      expect(detector.detect("Audit the changes in this file")).toBe(
        TaskType.CODE_REVIEW
      );
    });

    it("detects analysis tasks", () => {
      expect(detector.detect("Analyze the code structure")).toBe(TaskType.ANALYSIS);
      expect(detector.detect("What does this function do?")).toBe(TaskType.ANALYSIS);
      expect(detector.detect("Explain how this module works")).toBe(
        TaskType.ANALYSIS
      );
    });

    it("detects planning tasks", () => {
      expect(detector.detect("Plan the architecture for a new feature")).toBe(
        TaskType.PLANNING
      );
      expect(detector.detect("Design the system architecture")).toBe(
        TaskType.PLANNING
      );
      expect(detector.detect("Create a roadmap for the next release")).toBe(
        TaskType.PLANNING
      );
    });

    it("detects debugging tasks", () => {
      expect(detector.detect("Debug the error in login module")).toBe(
        TaskType.DEBUGGING
      );
      expect(detector.detect("Fix the error: TypeError undefined")).toBe(
        TaskType.DEBUGGING
      );
      expect(detector.detect("not working in production")).toBe(
        TaskType.DEBUGGING
      );
    });

    it("detects documentation tasks", () => {
      expect(detector.detect("Write documentation for the API")).toBe(
        TaskType.DOCUMENTATION
      );
      expect(detector.detect("Update the README file")).toBe(
        TaskType.DOCUMENTATION
      );
      expect(detector.detect("Add comments to the code")).toBe(
        TaskType.DOCUMENTATION
      );
    });

    it("detects question tasks", () => {
      expect(detector.detect("What is TypeScript language")).toBe(
        TaskType.QUESTION
      );
      expect(detector.detect("How do I use this library")).toBe(
        TaskType.QUESTION
      );
      expect(detector.detect("Can you explain to me the difference")).toBe(
        TaskType.QUESTION
      );
    });

    it("detects bug fix tasks", () => {
      expect(detector.detect("Fix the bug in payment processing")).toBe(
        TaskType.BUG_FIX
      );
      expect(detector.detect("Resolve issue in login")).toBe(TaskType.BUG_FIX);
      expect(detector.detect("Patch the security vulnerability")).toBe(
        TaskType.BUG_FIX
      );
    });

    it("detects refactoring tasks", () => {
      expect(detector.detect("Refactor the authentication module")).toBe(
        TaskType.REFACTORING
      );
      expect(detector.detect("Clean up the code structure")).toBe(
        TaskType.REFACTORING
      );
      expect(detector.detect("Optimize the database queries")).toBe(
        TaskType.REFACTORING
      );
    });

    it("detects test writing tasks", () => {
      expect(detector.detect("Write tests for the user service")).toBe(
        TaskType.TEST_WRITE
      );
      expect(detector.detect("Add unit tests for the calculator")).toBe(
        TaskType.TEST_WRITE
      );
      expect(detector.detect("Increase test coverage")).toBe(TaskType.TEST_WRITE);
    });

    it("returns UNKNOWN for unclear inputs", () => {
      expect(detector.detect("")).toBe(TaskType.UNKNOWN);
      expect(detector.detect("   ")).toBe(TaskType.UNKNOWN);
      expect(detector.detect("xyz")).toBe(TaskType.UNKNOWN);
    });
  });

  describe("detectWithConfidence()", () => {
    it("returns confidence score", () => {
      const result = detector.detectWithConfidence(
        "Create a function to validate email"
      );
      expect(result.type).toBe(TaskType.CODE_GENERATION);
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.matchedPatterns.length).toBeGreaterThan(0);
    });

    it("returns low confidence for ambiguous inputs", () => {
      const result = detector.detectWithConfidence("do something");
      expect(result.confidence).toBeLessThan(0.5);
    });
  });

  describe("detectBatch()", () => {
    it("detects multiple task types", () => {
      const inputs = [
        "Write a function to sort array",
        "Review the pull request",
        "Fix the bug in login",
      ];
      const results = detector.detectBatch(inputs);
      expect(results).toEqual([
        TaskType.CODE_GENERATION,
        TaskType.CODE_REVIEW,
        TaskType.BUG_FIX,
      ]);
    });
  });

  describe("addPattern()", () => {
    it("allows custom patterns", () => {
      const customDetector = new TaskTypeDetector();
      customDetector.addPattern({
        type: TaskType.CODE_GENERATION,
        keywords: ["custom-keyword"],
        patterns: [/custom-pattern/],
        weight: 2.0,
      });

      const result = customDetector.detect("custom-keyword something");
      expect(result).toBe(TaskType.CODE_GENERATION);
    });
  });
});

describe("TaskContextAdapter", () => {
  const adapter = new TaskContextAdapter();

  describe("adapt()", () => {
    it("adapts context for code generation", () => {
      const context = { projectPath: "/test" };
      const result = adapter.adapt(TaskType.CODE_GENERATION, context);

      expect(result.context.projectPath).toBe("/test");
      expect(result.suggestions.length).toBeGreaterThan(0);
      expect(result.metadata.complexity).toBeGreaterThan(0);
      expect(result.metadata.requiredCapabilities).toContain("code_generation");
    });

    it("adapts context for each task type", () => {
      const taskTypes = getAllTaskTypes();

      for (const taskType of taskTypes) {
        const result = adapter.adapt(taskType, {});
        expect(result.context.metadata?.taskType).toBe(taskType);
        expect(result.metadata.estimatedDuration).toBeGreaterThan(0);
      }
    });
  });

  describe("enrich()", () => {
    it("enriches context with relevant memories", () => {
      const memories = [
        {
          id: "1",
          content: "Previous code review feedback on authentication",
          type: "feedback",
          timestamp: Date.now() - 1000,
          relevance: 0.8,
        },
        {
          id: "2",
          content: "Bug fix for login issue",
          type: "fix",
          timestamp: Date.now() - 2000,
          relevance: 0.9,
        },
      ];

      const result = adapter.enrich(TaskType.BUG_FIX, memories);

      expect(result.relevantMemories.length).toBeGreaterThan(0);
      expect(result.contextHints.length).toBeGreaterThan(0);
    });

    it("filters memories by relevance", () => {
      const memories = [
        {
          id: "1",
          content: "Documentation update",
          type: "doc",
          timestamp: Date.now(),
          relevance: 0.5,
        },
        {
          id: "2",
          content: "Code refactoring patterns",
          type: "code",
          timestamp: Date.now(),
          relevance: 0.9,
        },
      ];

      const result = adapter.enrich(TaskType.REFACTORING, memories);

      // Should include the more relevant memory
      expect(
        result.relevantMemories.some((m) => m.content.includes("refactoring"))
      ).toBe(true);
    });
  });

  describe("getRecommendedActions()", () => {
    it("returns actions for code generation", () => {
      const actions = adapter.getRecommendedActions(TaskType.CODE_GENERATION);
      expect(actions.length).toBeGreaterThan(0);
      expect(actions[0].type).toBe("generate_code");
    });

    it("returns actions for debugging", () => {
      const actions = adapter.getRecommendedActions(TaskType.DEBUGGING);
      expect(actions.length).toBe(3);
      expect(actions.map((a) => a.type)).toContain("analyze_error");
    });

    it("returns empty array for unknown type", () => {
      const actions = adapter.getRecommendedActions(TaskType.UNKNOWN);
      expect(actions.length).toBe(0);
    });
  });
});

describe("Patterns", () => {
  it("has patterns for all task types", () => {
    const taskTypes = getAllTaskTypes();
    const patternTypes = new Set(DEFAULT_TASK_PATTERNS.map((p) => p.type));

    for (const type of taskTypes) {
      if (type !== TaskType.UNKNOWN) {
        expect(patternTypes.has(type)).toBe(true);
      }
    }
  });
});
