---
title: "GPT-5.6 Agent Definition Review Plan"
status: "done"
packages:
  - "pi-agents"
  - "pi-subagents"
  - "pi-compound-game-dev"
tags:
  - "review"
---
# GPT-5.6 Agent Definition Review Plan

## Objective

Review the workspace's agent and subagent definitions with GPT-5.6, then propose evidence-backed improvements without modifying agent definitions until the recommendations are reviewed and approved.

## Constraints

- This phase is read-only for agent definitions and package source.
- Preserve explicit model-pin support.
- Unpinned agents should continue inheriting the parent session model.
- Recommendations must distinguish prompt-quality improvements from package/runtime changes.
- Prefer concise definitions with clear scope, evidence expectations, stop conditions, and parent handoffs.

## Inventory

The review covered the original 18 definitions. The approved consolidation leaves 16 routable definitions:

- `pi-agents/agents/scout.md`
- `pi-subagents/agents/general.md`
- `pi-compound-game-dev/agents/research/*.md` (originally 5; now 3 after VCS consolidation)
- `pi-compound-game-dev/agents/review/*.md` (8)
- `pi-compound-game-dev/agents/workflow/*.md` (3)

## Review Lanes

1. **Portfolio and routing** — overlap, gaps, naming, descriptions, and selection reliability.
2. **Research definitions** — evidence discipline, boundedness, tool assumptions, and handoff quality.
3. **Review definitions** — severity discipline, scope boundaries, false-positive controls, and actionable outputs.
4. **Workflow and fallback definitions** — execution safety, completion criteria, and orchestration suitability.
5. **Agent-native architecture** — parity, observability, delegation contracts, and model-era assumptions.

Each lane should identify:

- strengths worth preserving
- concrete problems with file/section evidence
- recommendations classified as keep, clarify, streamline, merge, split, or retire
- cross-agent consistency improvements
- risks of over-optimizing the prompt

## Process

- [x] Establish inventory and review lanes.
- [x] Run five independent GPT-5.6 review passes.
- [x] Verify material findings against source definitions and the frontmatter parser/runtime.
- [x] Synthesize a prioritized recommendation set.
- [x] Record per-agent dispositions and proposed implementation slices.
- [x] Resolve the open design decisions in the findings document.
- [x] Obtain approval before editing definitions.
- [x] Implement the approved runtime, research, review, workflow, scout, and fallback-agent changes.
- [x] Validate package tests, frontmatter contracts, extension bundling, and a VCS-agent smoke run.
- [x] Align review/planning routing guidance with project-local agent discovery and the revised specialist boundaries.
- [x] Prepare dated changelogs, release versions, package validation, commits, and pushes for the three child packages.

## Follow-up Findings Outside the Approved Definition Rewrite

- [ ] Give package-agent registrations explicit lifecycle cleanup so stale project-package registrations cannot survive reload/project switches and be reclassified.
- [ ] Harden `cg_read_reference` error signaling, output truncation, and realpath/symlink containment.

## Outputs

- This plan: `docs/plans/2026-07-09-gpt-5-6-agent-definition-review-plan.md`
- Findings: `docs/reviews/2026-07-09-gpt-5-6-agent-definition-review.md`
