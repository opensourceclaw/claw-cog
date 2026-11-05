/**
 * claw-cog exceptions
 */

/**
 * Base exception for all claw-cog errors
 */
export class CogException extends Error {
  constructor(
    message: string,
    public readonly code: string
  ) {
    super(message);
    this.name = "CogException";
  }
}

/**
 * Thrown when confidence score is below threshold
 */
export class ConfidenceTooLowError extends CogException {
  constructor(
    public readonly confidence: number,
    public readonly threshold: number
  ) {
    super(`Confidence ${confidence} < ${threshold}`, "LOW_CONFIDENCE");
    this.name = "ConfidenceTooLowError";
  }
}

/**
 * Thrown when action execution fails
 */
export class ExecutionError extends CogException {
  constructor(
    message: string,
    public readonly actionId?: string,
    public readonly cause?: Error
  ) {
    super(message, "EXECUTION_ERROR");
    this.name = "ExecutionError";
    if (cause) {
      this.stack = `${this.stack}\nCaused by: ${cause.stack}`;
    }
  }
}

/**
 * Thrown when verification fails
 */
export class VerificationError extends CogException {
  constructor(
    message: string,
    public readonly moduleId?: string,
    public readonly score?: number,
    public readonly cause?: Error
  ) {
    super(message, "VERIFICATION_ERROR");
    this.name = "VerificationError";
    if (cause) {
      this.stack = `${this.stack}\nCaused by: ${cause.stack}`;
    }
  }
}

/**
 * Thrown when a policy violation is detected
 */
export class PolicyViolationError extends CogException {
  constructor(
    message: string,
    public readonly policyName?: string,
    public readonly decision?: string,
    public readonly context?: Record<string, unknown>
  ) {
    super(message, "POLICY_VIOLATION");
    this.name = "PolicyViolationError";
  }
}

/**
 * Thrown when input validation fails
 */
export class InputValidationError extends CogException {
  constructor(
    message: string,
    public readonly field?: string,
    public readonly value?: unknown
  ) {
    super(message, "INPUT_VALIDATION_ERROR");
    this.name = "InputValidationError";
  }
}

/**
 * Thrown when an operation times out
 */
export class TimeoutError extends CogException {
  constructor(
    message: string,
    public readonly timeoutMs?: number
  ) {
    super(message, "TIMEOUT_ERROR");
    this.name = "TimeoutError";
  }
}

/**
 * Error codes enum for programmatic handling
 */
export enum ErrorCode {
  LOW_CONFIDENCE = "LOW_CONFIDENCE",
  EXECUTION_ERROR = "EXECUTION_ERROR",
  VERIFICATION_ERROR = "VERIFICATION_ERROR",
  POLICY_VIOLATION = "POLICY_VIOLATION",
  INPUT_VALIDATION_ERROR = "INPUT_VALIDATION_ERROR",
  TIMEOUT_ERROR = "TIMEOUT_ERROR",
  UNKNOWN = "UNKNOWN",
}

/**
 * Check if error is a CogException
 */
export function isCogException(error: unknown): error is CogException {
  return error instanceof CogException;
}

/**
 * Get error code from any error
 */
export function getErrorCode(error: unknown): string {
  if (isCogException(error)) {
    return error.code;
  }
  return ErrorCode.UNKNOWN;
}
