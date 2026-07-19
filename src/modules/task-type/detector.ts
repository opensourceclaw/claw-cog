/**
 * claw-cog v5.4.0 - Task Type Detector
 */

import {
  TaskType,
  type DetectionResult,
  type TaskPattern,
  type ITaskTypeDetector,
} from "./types";
import { DEFAULT_TASK_PATTERNS } from "./patterns";
import { InputValidationError } from "../../exceptions";

/**
 * TaskTypeDetector - Detects task types from input text
 *
 * Uses keyword matching and pattern recognition to classify tasks.
 */
export class TaskTypeDetector implements ITaskTypeDetector {
  private patterns: TaskPattern[];
  private confidenceThreshold: number;

  constructor(
    patterns: TaskPattern[] = DEFAULT_TASK_PATTERNS,
    confidenceThreshold: number = 0.5
  ) {
    // Validate patterns
    if (!Array.isArray(patterns)) {
      throw new InputValidationError("Patterns must be an array", "patterns", typeof patterns);
    }
    for (const pattern of patterns) {
      this.validatePattern(pattern);
    }

    // Validate confidence threshold
    if (typeof confidenceThreshold !== "number" || confidenceThreshold < 0 || confidenceThreshold > 1) {
      throw new InputValidationError(
        "Confidence threshold must be a number between 0 and 1",
        "confidenceThreshold",
        confidenceThreshold
      );
    }

    this.patterns = patterns;
    this.confidenceThreshold = confidenceThreshold;
  }

  /**
   * Validate a task pattern
   */
  private validatePattern(pattern: TaskPattern): void {
    if (!pattern || typeof pattern !== "object") {
      throw new InputValidationError("Pattern must be an object", "pattern", typeof pattern);
    }
    if (!pattern.type) {
      throw new InputValidationError("Pattern must have a type", "pattern.type", pattern.type);
    }
    if (!Array.isArray(pattern.keywords)) {
      throw new InputValidationError("Pattern keywords must be an array", "pattern.keywords", typeof pattern.keywords);
    }
    if (!Array.isArray(pattern.patterns)) {
      throw new InputValidationError("Pattern regexes must be an array", "pattern.patterns", typeof pattern.patterns);
    }
  }

  /**
   * Detect the task type from input text
   */
  detect(input: string): TaskType {
    const result = this.detectWithConfidence(input);
    return result.type;
  }

  /**
   * Detect task type with confidence score
   */
  detectWithConfidence(input: string): DetectionResult {
    // Input validation
    if (input !== null && typeof input !== "string") {
      throw new InputValidationError("Input must be a string", "input", typeof input);
    }

    if (!input || input.trim().length === 0) {
      return {
        type: TaskType.UNKNOWN,
        confidence: 0,
        matchedPatterns: [],
      };
    }

    const normalizedInput = input.toLowerCase().trim();
    const scores: Map<TaskType, { score: number; patterns: string[] }> = new Map();

    // Score each task type
    for (const pattern of this.patterns) {
      const current = scores.get(pattern.type) ?? { score: 0, patterns: [] };

      // Keyword matching
      const keywordMatches = pattern.keywords.filter((keyword) =>
        normalizedInput.includes(keyword.toLowerCase())
      );

      // Pattern matching
      const patternMatches = pattern.patterns.filter((regex) =>
        regex.test(normalizedInput)
      );

      // Calculate score
      const keywordScore = keywordMatches.length / pattern.keywords.length;
      const patternScore = patternMatches.length > 0 ? 1 : 0;
      const totalScore =
        (keywordScore * 0.4 + patternScore * 0.6) * pattern.weight;

      current.score += totalScore;
      current.patterns.push(
        ...keywordMatches,
        ...patternMatches.map((r) => r.source)
      );

      scores.set(pattern.type, current);
    }

    // Find the best match
    let bestType = TaskType.UNKNOWN;
    let bestScore = 0;
    let bestPatterns: string[] = [];

    for (const [type, data] of scores) {
      if (data.score > bestScore) {
        bestScore = data.score;
        bestType = type;
        bestPatterns = data.patterns;
      }
    }

    // Normalize confidence to 0-1 range
    const confidence = Math.min(1, bestScore);
    const matchedPatterns = [...new Set(bestPatterns)];

    // If confidence is below threshold, return UNKNOWN
    if (confidence < this.confidenceThreshold) {
      return {
        type: TaskType.UNKNOWN,
        confidence,
        matchedPatterns,
      };
    }

    return {
      type: bestType,
      confidence: Math.round(confidence * 100) / 100,
      matchedPatterns,
    };
  }

  /**
   * Detect task types for multiple inputs
   */
  detectBatch(inputs: string[]): TaskType[] {
    return inputs.map((input) => this.detect(input));
  }

  /**
   * Add a custom pattern
   */
  addPattern(pattern: TaskPattern): void {
    this.patterns.push(pattern);
  }

  /**
   * Get all patterns
   */
  getPatterns(): TaskPattern[] {
    return [...this.patterns];
  }

  /**
   * Set confidence threshold
   */
  setConfidenceThreshold(threshold: number): void {
    this.confidenceThreshold = threshold;
  }
}

/**
 * Default detector instance
 */
export const defaultDetector = new TaskTypeDetector();
