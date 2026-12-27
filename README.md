# claw-cog

<div align="center">

**Cognition Module for AI Agent**

*Global Workspace · C0-C1-C2 Architecture · Metacognitive Assessment*

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Version](https://img.shields.io/badge/Version-7.1.0-blue.svg)](https://github.com/opensourceclaw/claw-cog/releases/tag/v7.1.0)
[![Node](https://img.shields.io/badge/Node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)

</div>

---

## Taxonomy Note

claw-cog is a **cross-layer research component**: the GNWT global workspace has no single home in engineering-plane taxonomies of agent harnesses (e.g. the ETCLOVG seven-layer taxonomy). Its workspace face is adjacent to the Context layer (attention / context selection); its metacognitive-assessment face is adjacent to the Verification layer (judgement output). Both faces are first-class research surfaces, deliberately kept out of the production context engine (claw-ctx) to keep change cadences independent. See the family ETCLOVG mapping analysis (devclaw docs, 2026-09-20) for the classification rationale. Assessment outputs travel outside the component via the family `EvaluationResult` contract (vendored, see claw-eva `docs/evaluation-contract.md`).

## Project Overview

**claw-cog** is the **Cognition Module** of OpenClaw, implementing agent consciousness capabilities based on established cognitive neuroscience theories:

- **Global Workspace Theory** (GNWT) — Baars, Dehaene
- **C0-C1-C2 Layered Architecture** — Dehaene et al.
- **meta-d' Metacognition** — Maniscalco & Lau

It builds on [claw-mem](https://github.com/opensourceclaw/claw-mem) (memory) and [claw-rl](https://github.com/opensourceclaw/claw-rl) (learning), together forming **Digital Consciousness**.

### Core Features

| Feature | Description |
|---------|-------------|
| **GNWT Global Workspace** | Subscriber broadcast + integration across C0/C1/C2 layers |
| **C0-C1-C2 Pipeline** | Unconscious pattern matching → conscious access → metacognitive assessment |
| **meta-d' Metacognition** | Maniscalco & Lau sensitivity metrics with confidence calibration |
| **Cognitive Load Monitoring** | Real-time load estimation with 3-level threshold alerts (v6.3.0) |
| **A/B Strategy Evaluation** | ABEvaluator control-vs-treatment comparison + DecisionTracker outcome scoring (v6.5.0) |
| **State Visualization** | Cognitive state snapshots, history tracking and trend export (v6.2.0) |
| **TypeScript Native** | Direct TS bridge since v5.12.0 — no subprocess, runs in-process |
| **Plugin Surfaces** | OpenClaw plugin (3 `cog_*` tools) + pi agent adapter (3 cognitive tools) |

### Why claw-cog?

Agent stacks usually fake self-awareness with a prompt that says "reflect on your answer". claw-cog implements the real cognitive-science machinery instead:

- **Theory-Grounded**: Every layer maps to a published indicator property (GWT / RPT / HOT / AST / PP) — not a metaphor
- **Measurable**: meta-d' / M-ratio metacognition metrics are computed from actual calibration data, not self-reported
- **Composable**: The workspace broadcasts to any subscriber; claw-mem and claw-rl are peers, not dependencies baked into the loop
- **Governed**: Cognition outputs flow through the family `EvaluationResult` contract, and the module itself is subject to claw-gov

---

## Competitive Analysis

We compare claw-cog against the most common self-monitoring approaches in agent frameworks: **Reflexion-style reflection loops**, **ad-hoc confidence prompting**, and **memory-based self-models** (e.g. LangChain memory summarizers).

Note: these approaches are prompt/engineering patterns; claw-cog is a dedicated cognition runtime. The comparison highlights where a theory-grounded runtime differs from prompt patterns.

### Comprehensive Comparison

| Dimension | claw-cog | Reflexion loops | Confidence prompting | Memory self-models |
|----------|-----------|-----------------|----------------------|---------------------|
| Self-monitoring | C2 metacognitive layer with meta-d' metrics | Verbal self-critique | "How confident are you?" | Summarized self-facts |
| Attention model | GNWT global workspace broadcast | None | None | Retrieval weighting |
| Calibration | Measured (meta-d', M-ratio) | Self-reported | Self-reported | Not measured |
| Load awareness | LoadEstimator + threshold alerts | None | None | None |
| Decision A/B testing | ABEvaluator + DecisionTracker | Occasionally hand-rolled | None | None |
| Latency overhead | In-process TS (sub-ms per stage) | Extra LLM calls per loop | +1 LLM call | Retrieval calls |
| Theory grounding | Published indicator properties | Heuristic | Heuristic | Heuristic |

### When to Choose Which

| Use Case | Recommended |
|----------|-------------|
| OpenClaw agents needing calibrated confidence | claw-cog |
| Cognitive overload detection and alerting | claw-cog |
| Quick verbal self-review on a budget | Reflexion-style loops |
| One-off output quality judgment | Confidence prompting |
| Long-term self-consistency from conversation history | Memory self-models |

### Summary

Reflection patterns approximate the *output* of metacognition with extra prompts; claw-cog implements the *machinery* — workspace, layers, calibration, load — and exposes it as measurable state.

---

## Milestones and Progress

| Version | Date | Theme | Status |
|---------|------|-------|--------|
| v7.1.0 | 2026-12-02 | `cog_calibrate` tool | Current |
| v7.0.2 | 2026-12-02 | `normInv` returned wrong standard-normal quantiles, invalidating every meta-d' number. | |
| v7.0.1 | 2026-11-30 | reload.turnHandover (#4) | |
| v7.0.0 | 2026-11-30 | Security: zod 4.6.6+ (clears the inherited zod advisory) |  |
| v6.6.1 | 2026-08 | Patch release on the pi-adapter line | |
| v6.6.0 | 2026-08-22 | pi agent adapter (`pi_plugin/`, 3 cognitive tools) | |
| v6.5.0 | 2026-08-11 | ABEvaluator (strategy A/B) + DecisionTracker (outcome scoring) | |
| v6.4.0 | 2026-08-11 | Maintenance release | |
| v6.3.0 | 2026-08-10 | LoadEstimator + LoadThreshold (cognitive load monitoring) | |
| v6.2.0 | 2026-08-09 | StateSnapshot / StateHistory (cognitive state visualization) | |
| v6.1.0 | 2026-08-01 | `IInferenceCapability` for OpenClaw Runtime | |
| v5.12.0 | 2026-07-31 | TypeScript migration complete (Python runtime archived) | |
| v5.2.0 | 2026-06-02 | Internal maintenance update | |
| v3.1.0 | 2026-05-24 | Indicator properties: GWT / RPT / HOT / AST | |
| v3.0.0 | 2026-05-24 | C0-C1-C2 layered architecture | |
| v1.0.0rc2 | 2026-05-13 | First public candidate (Python era) | |

### Upcoming

- devclaw `before_tool_call` hook wiring (family governance integration, alongside claw-gov)
- Perceptual Presence (PP) indicator — the last of the Butlin et al. set (v4.0.0 line)

---

## Installation

### Prerequisites

- **Node.js**: 18 or higher
- **npm**: Latest version
- Optional peer: `@earendil-works/pi-agent-core >= 0.84.2` (pi adapter only)

### Quick Install

```bash
# Clone the repository
git clone https://github.com/opensourceclaw/claw-cog.git
cd claw-cog

# Install dependencies
npm install

# Build the project
npm run build
```

### As OpenClaw Plugin

**The plugin entry (`openclaw.plugin.json` → `./openclaw_plugin/index.ts`) points at the built plugin wrapper — run the root build first. A bare git clone without a build cannot be loaded.**

`activation.onStartup: true` makes the plugin load at gateway startup; the three cognition tools in `contracts.tools` register automatically.

The plugin **id** is `claw-cog`. The sanctioned enable path is the plugin CLI, which writes `plugins.entries.claw-cog.enabled: true` for you:

```bash
openclaw plugins install <claw-cog.tgz-or-dir> --force --accept-capabilities
```

If your config uses the exclusive `plugins.allow` list, the id to list is `claw-cog`:

```json
{
  "plugins": {
    "allow": ["claw-cog"]
  }
}
```

Note: claw-cog is a **standalone (slot-less) plugin**. Slot keys (`plugins.slots.`) only exist for `memory` (claw-mem) and `contextEngine` (claw-ctx) — claw-cog is enabled by id instead. The Python runtime is archived (`archive/`); the TypeScript bridge replaces it since v5.12.0.

### As Pi Agent Plugin

claw-cog also ships a **pi agent** adapter (`pi_plugin/`, since v6.6.0). Three cognitive tools are wrapped as pi agent `AgentTool` definitions with TypeBox schemas.

- **Peer dependency**: `@earendil-works/pi-agent-core >= 0.84.2`.

### Verify Installation

```bash
# Run the test suite (vitest, 33 test files)
npm test

# Build for production
npm run build
```

---

## Architecture

```
┌──────────────────────────────────────────────┐
│              O: Observation                   │
│       Anomaly Detection · Self Monitoring     │
├──────────────────────────────────────────────┤
│              V: Volition                      │
│       Goal Tracking · Intention Selection     │
├──────────────────────────────────────────────┤
│              C2: Metacognitive                │
│     Self-Monitoring · Confidence Assessment   │
│          Goal Tracking · Protention           │
├──────────────────────────────────────────────┤
│          C1: Conscious Access (GWT)           │
│    Global Workspace · Integration · Broadcast │
├──────────────────────────────────────────────┤
│             C0: Unconscious                   │
│     Pattern Matching · Auto Responses ·       │
│            Primal Impressions                 │
└──────────────────────────────────────────────┘
         ↕                        ↕
    claw-mem (Memory)      claw-rl (Learning)
```

**ETCLOVG+E Pipeline**: `Input → O (Observe) → V (Volition) → C2 (Metacognitive) → C1 (Workspace) → C0 (Pattern) → Execution → Output`

**Indicator Properties** (Butlin et al.):

| Theory | Indicator | Status |
|--------|-----------|:------:|
| GWT | Global Workspace Theory | ✅ |
| RPT | Recurrent Processing Theory | ✅ |
| HOT | Higher-Order Thought Theory | ✅ |
| AST | Attention Schema Theory | ✅ |
| PP | Perceptual Presence | planned |

---

## Core Components

| Component | Description |
|-----------|-------------|
| `GlobalWorkspace` | GNWT implementation — subscriber broadcast + integration |
| `CognitionCapabilityAdapter` | Main OpenClaw capability face (`ICognitionCapability`) |
| `InferenceCapabilityAdapter` | infer / batchInfer / status for the Runtime (`IInferenceCapability`) |
| `Calibrator` | meta-d' confidence calibration |
| `VerificationOrchestrator` | Metacognitive verification pipeline |
| `ConfidenceExposer` | Exposes calibrated confidence to consumers |
| `CogExecutor` / `ExecutionRollback` | Governed execution with rollback |
| `PolicyEnforcer` / `InputFilter` | Governance guardrails at the cognition boundary |
| `LoadEstimator` / `LoadThreshold` | Cognitive load estimation and alerting (v6.3.0) |
| `ABEvaluator` / `DecisionTracker` | Strategy A/B evaluation and decision quality tracking (v6.5.0) |
| `StateSnapshot` / `StateHistory` / `StatePublisher` | Cognitive state visualization (v6.2.0) |
| `cogState` | Cog state tool input/output types |

---

## Usage

### Basic API

```typescript
import {
  CognitionCapabilityAdapter,
  Calibrator,
  GlobalWorkspace,
  cogState,
} from '@opensourceclaw/claw-cog';

// The capability face wraps the cognition pipeline for the runtime:
// → DecisionResult (level + confidence + metacognitive assessment)
const decision = await cog.analyze({ input: 'Ship v7.8.1 to production?' });

// Batch inference with status introspection: infer / batchInfer / getStatus
const status = await cog.getStatus();

// Expose calibrated confidence (not self-reported): ConfidenceExposer
```

Cognition results travel outside the component through the family `EvaluationResult` contract (vendored — see claw-eva `docs/evaluation-contract.md`).

### Cognitive Load Monitoring

```typescript
import { LoadEstimator, LoadThreshold } from '@opensourceclaw/claw-cog';

// Real-time load estimation from C0/C1/C2 (attention, memory pressure,
// task complexity, metacognitive) with configurable weights (v6.3.0)
const estimator = new LoadEstimator({ weights: { attention: 0.4 } });

// 3-level threshold detection (normal/warning/overload) with AlertEvent
// generation on level transitions
const threshold = new LoadThreshold();
```

### A/B Strategy Evaluation

```typescript
import { ABEvaluator, DecisionTracker } from '@opensourceclaw/claw-cog';

// A/B comparison engine for strategy paths — control vs treatment (v6.5.0)
const ab = new ABEvaluator();

// Decision quality tracking with outcome scoring
const tracker = new DecisionTracker();
```

### OpenClaw Integration

claw-cog integrates with OpenClaw as a **standalone (slot-less) plugin** — the three `cog_*` tools register at gateway startup via `activation.onStartup`:

```bash
openclaw plugins install <claw-cog.tgz-or-dir> --force --accept-capabilities
```

If your config uses the exclusive `plugins.allow` list, the id to list is `claw-cog` (the manifest id):

```json
{
  "plugins": {
    "allow": ["claw-cog"]
  }
}
```

Note: memory slot functionality is provided by claw-mem; context engine functionality is provided by claw-ctx.

---

## Testing

```bash
# Run all tests (vitest, 33 test files)
npm test

# Type check
npm run typecheck

# Lint
npm run lint
```

---

## Contributing

We welcome contributions from the community!

### How to Contribute

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Community channels

- **GitHub Issues**: Report bugs and request features
- **Discussions**: Ask questions and share ideas

### Development Setup

```bash
# Clone and setup
git clone https://github.com/opensourceclaw/claw-cog.git
cd claw-cog

# Install dependencies
npm install

# Run development tests
npm test

# Build for production
npm run build
```

---

We welcome contributions! See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup, coding standards, and PR guidelines.

---

## License

claw-cog is licensed under the **Apache License 2.0**.

```
Copyright 2026 OpenSourceClaw Contributors

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

### Why Apache 2.0?

- **Permissive**: Allows commercial use and modifications
- **Safe**: Provides patent protections for contributors
- **Compatible**: Works well with other open source licenses
- **Industry Standard**: Used by Google, IBM, and other major projects

---

## Support

- **Issue Tracker**: [github.com/opensourceclaw/claw-cog/issues](https://github.com/opensourceclaw/claw-cog/issues)
- **Discussions**: [github.com/opensourceclaw/claw-cog/discussions](https://github.com/opensourceclaw/claw-cog/discussions)


---

<div align="center">

*Building Digital Consciousness, One Layer at a Time*

</div>
