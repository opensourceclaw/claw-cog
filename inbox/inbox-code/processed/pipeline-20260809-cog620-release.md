# Task: claw-cog v6.2.0 - RELEASE Stage

**From**: ArchitectAgent (Friday)
**To**: CodeAgent (Jarvis)
**Date**: 2026-08-09
**Priority**: High
**PipelineId**: pipeline-20260809-cog620
**Version**: v6.2.0
**Stage**: RELEASE
**Project**: claw-cog
**Project Location**: ~/workspace/osprojects/claw-cog/

---

## Background

TEST Stage passed (Edith independent verification, 235/235 tests, 8/8 acceptance criteria). Entering RELEASE Stage.

## RELEASE SubStages

### 1. git-commit

Stage 1: Commit all v6.2.0 changes to git.

```bash
cd ~/workspace/osprojects/claw-cog
git add -A
git status  # verify all changes are expected
```

Expected changes:
- NEW: `src/visualization/state-snapshot.ts`
- NEW: `src/visualization/state-history.ts`
- NEW: `src/visualization/state-publisher.ts`
- NEW: `src/tools/cog_state.ts`
- NEW: `tests/state-snapshot.test.ts`
- NEW: `tests/state-history.test.ts`
- NEW: `tests/state-publisher.test.ts`
- NEW: `tests/cog_state.test.ts`
- MODIFIED: `src/core/agent.ts`
- MODIFIED: `src/capabilities/ICognitionCapability.ts`
- MODIFIED: `src/capabilities/CognitionCapabilityAdapter.ts`
- MODIFIED: `src/index.ts`
- MODIFIED: `package.json` (6.1.0 -> 6.2.0)

Commit message:
```
release: v6.2.0 - Cognitive State Visualization

- StateSnapshot: capture cognitive state from ConsciousAgent
- StateHistory: track state transitions with time-range query and trend export
- StatePublisher: pub/sub for cognitive state changes
- cog_state tool: DevClaw plugin tool returning snapshot JSON
- CognitionCapabilityAdapter: +getSnapshot() integration
- 21 new tests (235 total), 0 regressions, 0 breaking changes
```

### 2. CHANGELOG

Update `CHANGELOG.md` with v6.2.0 entry:

```markdown
## v6.2.0 (2026-08-09)

### Added
- **StateSnapshot** (`src/visualization/state-snapshot.ts`): Capture cognitive state (C0/C1/C2 + meta-d') from ConsciousAgent
- **StateHistory** (`src/visualization/state-history.ts`): Track state transitions over time with query and trend export
- **StatePublisher** (`src/visualization/state-publisher.ts`): Pub/sub mechanism for cognitive state change notifications
- **cog_state tool** (`src/tools/cog_state.ts`): DevClaw plugin tool returning current cognitive snapshot as JSON
- `ConsciousAgent.getLastProcessResult()`: Expose last process result for snapshot capture
- `ConsciousAgent.getConfidenceHistory()` / `getCorrectnessHistory()`: Read-only access to calibration data
- `ICognitionCapability.getSnapshot()`: New interface method for cognitive state access
- `CognitionCapabilityAdapter.getSnapshot()`: Full integration with StateSnapshot/StateHistory/StatePublisher

### Changed
- `package.json`: 6.1.0 -> 6.2.0
- `src/index.ts`: +8 export statements for new visualization modules

### Tests
- 21 new tests across 4 files (235 total, 0 regressions)
- Test coverage: empty state, real data, immutability, error isolation, maxSize pruning, trend export
- Edith independent verification: PASS (8/8 acceptance criteria)
```

### 3. Tag

```bash
git tag v6.2.0
```

---

## Acceptance Criteria

- [ ] All changes committed with proper commit message
- [ ] CHANGELOG.md updated with v6.2.0 entry
- [ ] git tag v6.2.0 created
- [ ] `git status` clean after commit
- [ ] `git log --oneline -1` shows v6.2.0 release commit

---

## ⚠️ Important Notes

- ❌ **Do NOT push to GitHub** - Peter will approve push separately
- ❌ **Do NOT create GitHub Release** - that requires Peter's approval
- ✅ Only commit locally + tag

---

## Output

Write release report to:
`inbox/inbox-results/pipeline-20260809-cog620-release-complete.md`

Include:
- Commit hash
- Commit message
- Tag created
- CHANGELOG entry
- git status (clean)
- File count changed

---

## Project Location

`~/workspace/osprojects/claw-cog/`
