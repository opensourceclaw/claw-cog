/**
 * claw-cog CLI Commands
 * @version 5.11.0
 */

import { ActionExecutor } from "../execution/executor";
import { VerificationOrchestrator } from "../verification/orchestrator";
import { PolicyEnforcer } from "../governance/policy";
import { TaskTypeDetector } from "../modules/task-type/detector";
import { TaskType } from "../modules/task-type/types";

// Version from package.json
const VERSION = "5.11.0";

/**
 * Print help message
 */
function printHelp(): void {
  console.log(`
claw-cog - GNWT-based Consciousness Layer for AI agents

Usage:
  claw-cog <command> [options]

Commands:
  run <task>       Execute a task through the consciousness layer
  verify <input>   Verify input against policies and constraints
  version          Show version information
  help             Show this help message

Options:
  --verbose        Enable verbose output
  --json           Output in JSON format

Examples:
  claw-cog run "Analyze the codebase"
  claw-cog verify "delete all files"
  claw-cog version
`);
}

/**
 * Show version
 */
function showVersion(): void {
  console.log(`claw-cog v${VERSION}`);
}

/**
 * Run a task through the consciousness layer
 */
function runTask(task: string, options: { verbose?: boolean; json?: boolean }): void {
  const detector = new TaskTypeDetector();
  const executor = new ActionExecutor();

  // Detect task type
  const detection = detector.detectWithConfidence(task);

  if (options.json) {
    console.log(JSON.stringify({
      task,
      type: detection.type,
      confidence: detection.confidence,
      matchedPatterns: detection.matchedPatterns,
      status: "analyzed"
    }, null, 2));
    return;
  }

  if (options.verbose) {
    console.log(`Task: ${task}`);
    console.log(`Detected type: ${detection.type}`);
    console.log(`Confidence: ${(detection.confidence * 100).toFixed(1)}%`);
  }

  if (detection.type === TaskType.UNKNOWN) {
    console.log("Unable to determine task type. Please provide more context.");
    return;
  }

  console.log(`Task recognized as: ${detection.type}`);
}

/**
 * Verify input against policies
 */
function verifyInput(input: string, options: { verbose?: boolean; json?: boolean }): void {
  const enforcer = new PolicyEnforcer();

  try {
    const result = enforcer.evaluate(input, {});

    if (options.json) {
      console.log(JSON.stringify({
        input,
        allowed: result.allowed,
        decision: result.decision,
        explanation: result.explanation
      }, null, 2));
      return;
    }

    if (options.verbose) {
      console.log(`Input: ${input}`);
      console.log(`Decision: ${result.decision}`);
      console.log(`Explanation: ${result.explanation}`);
    }

    if (result.allowed) {
      console.log("✓ Input allowed");
    } else {
      console.log(`✗ Input denied: ${result.explanation}`);
    }
  } catch (error) {
    if (options.json) {
      console.log(JSON.stringify({
        input,
        error: error instanceof Error ? error.message : String(error),
        allowed: false
      }, null, 2));
    } else {
      console.log(`✗ Policy violation: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * Parse command line arguments
 */
function parseArgs(args: string[]): {
  command: string;
  positional: string[];
  options: { verbose?: boolean; json?: boolean };
} {
  const options: { verbose?: boolean; json?: boolean } = {};
  const positional: string[] = [];

  for (const arg of args) {
    if (arg === "--verbose") {
      options.verbose = true;
    } else if (arg === "--json") {
      options.json = true;
    } else if (!arg.startsWith("-")) {
      positional.push(arg);
    }
  }

  return {
    command: positional[0] ?? "help",
    positional: positional.slice(1),
    options
  };
}

/**
 * Main CLI runner
 */
export async function runCLI(args: string[]): Promise<void> {
  const { command, positional, options } = parseArgs(args);

  switch (command) {
    case "help":
    case "--help":
    case "-h":
      printHelp();
      break;

    case "version":
    case "--version":
    case "-v":
      showVersion();
      break;

    case "run":
      if (positional.length === 0) {
        console.error("Error: Missing task argument");
        console.error("Usage: claw-cog run <task>");
        process.exit(1);
      }
      runTask(positional.join(" "), options);
      break;

    case "verify":
      if (positional.length === 0) {
        console.error("Error: Missing input argument");
        console.error("Usage: claw-cog verify <input>");
        process.exit(1);
      }
      verifyInput(positional.join(" "), options);
      break;

    default:
      console.error(`Unknown command: ${command}`);
      console.error("Run 'claw-cog help' for usage information.");
      process.exit(1);
  }
}
