/** claw-cog CLI */
import { runCLI } from "./cli/commands";

// Re-export for CLI entry point
export { runCLI };

// Default export for programmatic usage
export default function main(): void {
  const args = process.argv.slice(2);
  runCLI(args).catch((error) => {
    console.error("Error:", error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
