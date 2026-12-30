/**
 * claw-cog v5.0.0 Plugin Bridge — Direct TypeScript (no Python subprocess)
 *
 * Wraps ConsciousAgent from TS core for OpenClaw plugin use.
 */

import { ConsciousAgent } from "../../dist/core/agent";

export interface ClawCogConfig {
  workspaceDir?: string;
  autoInject?: boolean;
  gnwtEnabled?: boolean;
  metaDEnabled?: boolean;
  temporalEnabled?: boolean;
  topK?: number;
  confidenceThreshold?: number;
}

const MAX_INJECT_CONTEXT_CHARS = 2000;

type ExtendedMetaDReport = {
  metaDPrime: number;
  meanConfidence?: number;
  confidenceVariance?: number;
  type1Accuracy?: number;
  calibrationScore?: number;
  confidence?: number;
  sampleSize?: number;
  windowSize?: number;
  warning?: string;
};

function formatMetric(value: unknown, digits = 3): string {
  return typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits) : "n/a";
}

export class TsBridge {
  private agent: ConsciousAgent;
  private autoInject: boolean;

  constructor(config: ClawCogConfig = {}, sharedAgent?: ConsciousAgent) {
    this.autoInject = config.autoInject !== false;
    this.agent =
      sharedAgent ??
      new ConsciousAgent({
        gnwtEnabled: config.gnwtEnabled ?? true,
        metaDEnabled: config.metaDEnabled ?? true,
        temporalEnabled: config.temporalEnabled ?? true,
        confidenceThreshold: config.confidenceThreshold ?? 0.7,
      });
  }

  async getConsciousnessStatus() { return this.agent.state; }
  async analyzeConsciousness(input: string) {
    const result = this.agent.process(input);
    const report = this.agent.getMetaDReport();
    return { process: result, metrics: report };
  }
  /**
   * Render the current metacognitive/time state as a bounded, deterministic
   * system-context block. Returns null until calibration data exists (or when
   * autoInject is disabled). Does not include sessionElapsedMs/timestamps.
   */
  async injectConsciousness(): Promise<{ injected: boolean; context: string | null }> {
    if (!this.autoInject) return { injected: false, context: null };

    const confidences = this.agent.getConfidenceHistory();
    const correctness = this.agent.getCorrectnessHistory();
    const report = (await this.getMetaDReport()) as ExtendedMetaDReport;
    const sampleSize = typeof report.sampleSize === "number" ? report.sampleSize : confidences.length;
    const windowSize =
      typeof report.windowSize === "number"
        ? report.windowSize
        : Math.min(confidences.length, correctness.length);
    if (
      sampleSize <= 0 ||
      windowSize <= 0 ||
      typeof report.metaDPrime !== "number" ||
      !Number.isFinite(report.metaDPrime)
    ) {
      return { injected: false, context: null };
    }

    const status = await this.getConsciousnessStatus();
    const temporal = await this.getTemporalState();
    const calibrationScore = report.calibrationScore ?? report.confidence;

    const lines: string[] = [
      "[claw-cog] Metacognitive calibration state",
      `- meta-d': ${formatMetric(report.metaDPrime)} (samples: ${sampleSize}, window: ${windowSize})`,
    ];
    if (typeof report.warning === "string" && report.warning.trim()) {
      lines.push(`- warning: ${report.warning.trim()}`);
    }
    lines.push(
      `- Confidence calibration: mean=${formatMetric(report.meanConfidence)}, variance=${formatMetric(report.confidenceVariance)}, type1 accuracy=${formatMetric(report.type1Accuracy)}, calibration score=${formatMetric(calibrationScore)}`,
      `- Temporal awareness: ${typeof temporal?.temporalAwareness === "string" ? temporal.temporalAwareness : "unknown"}`,
      `- Consciousness layer: C${typeof status?.currentLayer === "number" ? status.currentLayer : 0}`,
      "Guidance: This is your metacognitive calibration state; use it to judge whether your confidence is trustworthy for this session.",
    );

    const context = lines.join("\n").slice(0, MAX_INJECT_CONTEXT_CHARS);
    return { injected: true, context };
  }
  async getMetaDReport() { return this.agent.getMetaDReport(); }
  async getTemporalState() { return this.agent.getTemporalState(); }

  async connect() { /* no-op: TS core is always ready */ }
  async disconnect() { /* no-op */ }
  isConnected(): boolean { return true; }
}
