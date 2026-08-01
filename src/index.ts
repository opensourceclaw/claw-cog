/** claw-cog: CLI, config, index exports */
export type { CogConfig } from "./config/defaults"; export { mergeConfig, DEFAULT_CONFIG } from "./config/defaults";
export { GlobalWorkspace } from "./core/workspace"; export type { WorkspaceState, C1Result, C2Result, ConsciousnessLevel } from "./core/workspace";
export { PolicyEnforcer } from "./governance/policy"; export { InputFilter } from "./governance/guardrails_input";
export { Calibrator } from "./verification/calibrator"; export { VerificationOrchestrator } from "./verification/orchestrator";
export { ConfidenceExposer } from "./confidence_exposure"; export { CogExecutor } from "./execution/executor";
export { ExecutionRollback } from "./execution/rollback"; export { ResultCollector } from "./execution/result";
export { ExecutionContextManager } from "./execution/context";
// v5.11.0: Export error classes
export {
  CogException,
  ConfidenceTooLowError,
  ExecutionError,
  VerificationError,
  PolicyViolationError,
  InputValidationError,
  TimeoutError,
  ErrorCode,
  isCogException,
  getErrorCode,
} from "./exceptions";

// v6.0.0: Cognition Capability
export { CognitionCapabilityAdapter } from "./capabilities/CognitionCapabilityAdapter";
export type { ICognitionCapability, DecisionResult, AssessmentResult, MetaDReport } from "./capabilities/ICognitionCapability";

// v6.1.0: Inference Capability
export { InferenceCapabilityAdapter } from "./capabilities/InferenceCapabilityAdapter";
export type { IInferenceCapability, InferOptions, InferResult, InferenceStatus } from "./capabilities/IInferenceCapability";
