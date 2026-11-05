#!/usr/bin/env node

/**
 * claw-cog CLI Entry Point
 * @version 5.11.0
 */

import { runCLI } from "./commands";

// Run CLI
runCLI(process.argv.slice(2)).catch((error) => {
  console.error("Fatal error:", error instanceof Error ? error.message : String(error));
  process.exit(1);
});
