---
title: "Restore Intentional Workflow Trigger Boundaries"
status: "done"
packages:
  - "pi-workflow"
  - "pi-configurator"
  - "pi-game-dev"
tags:
  - "fix"
---
# Restore Intentional Workflow Trigger Boundaries

## Executive Summary

Remove the model-invokable `workflow-orchestration` skill introduced by the modular refactor and restore `pi-workflow` prompt commands as the only packaged entry points for complete plan, work, review, resolution, triage, changelog, loop, compound-learning, and documentation-grooming workflows. Remove the duplicate `/cg-*` generic workflow prompts and broad `game-dev-workflows` skill from `pi-game-dev`; that package should remain available for future prompts and skills that own genuinely game-development-specific operations, not mirror or decorate the generic workflow catalog.

The refactor currently advertises broad workflow skills in every Pi session. Because Pi places skill names and descriptions in the system prompt, an agent can independently load them for an ordinary request, trigger packaged workflow behavior without an invoked command, or combine multiple workflow profiles. The `pi-workflow` canonical prompts compound the issue by acting only as thin routers into its skill, while the `pi-game-dev` prompts duplicate the same command set under `/cg-*` names and route through both skills.

The intended boundary is:

- users intentionally invoke workflow prompts such as `/plan`, `/work`, or `/review`;
- each invoked prompt contains the controlling workflow instructions;
- references and tools may support an active workflow but cannot initiate one;
- supplementary agents are selected only by the root session within an intentionally invoked workflow;
- ordinary user requests remain ordinary requests unless the user explicitly invokes or unmistakably requests a packaged workflow;
- `pi-workflow` owns the generic workflow command catalog exactly once;
- `pi-game-dev` publishes prompts or skills only when they represent future game-development-specific operations that do not duplicate or decorate a generic workflow command.

`workflow_preflight` remains a provider-readiness and routing tool. It does not become a workflow entry point and must not infer that a packaged workflow was invoked.

## Coordination Contract

Implement this plan under `docs/plans/2026-07-27-july-26-27-parallel-implementation-coordination-plan.md`. In `pi-workflow`, this plan and `docs/plans/2026-07-26-bounded-review-and-validation-workflow-plan.md` are one combined implementation lane: rewrite each canonical prompt once with both the intentional activation contract and the applicable bounded-delivery policy. Do not add bounded-review behavior to `skills/workflow-orchestration/` before deleting that skill.

`pi-workflow` owns activation and lifecycle semantics. After that contract is stable, `pi-subagents` and `pi-agents` align their delegation and reviewer-output guidance without creating alternate workflow entry points. `pi-game-dev` removal can proceed in parallel, while `pi-configurator` catalog cleanup waits for the final validated `pi-workflow` and `pi-game-dev` resource inventories.

## Problem Statement

### Legacy behavior

At planning time, the pinned legacy prompts under `pi-workflow/compatibility/legacy-reference-v1/prompts/` contained their workflow directly. For example, `cg-work.md` defined input handling, explicit slash-command intent handling, reference loading, execution phases, quality checks, and shipping behavior. That retired reference surface was removed under [ADR 0007](../decisions/0007-retire-compound-game-dev-migration-scaffolding.md) and is historical evidence only, not a current path or rerunnable fixture.

The legacy work prompt also states that mentioning a command in prose, quoting it, or asking what it does is not execution intent. This protects explanation and documentation conversations from accidentally starting a mutation-oriented workflow.

### Current behavior

The current canonical prompts under `pi-workflow/prompts/` are approximately eight lines each and route through `pi-workflow/skills/workflow-orchestration/SKILL.md`.

The skill description advertises planning, work, review, review-resolution, triage, changelog, loops, compound learning, and documentation grooming as generally applicable capabilities. Pi includes that description in the system prompt and expects agents to load matching skills on demand. Consequently:

1. workflow activation is no longer controlled by slash-command invocation;
2. an agent may autonomously select a complete workflow for a normal request;
3. prompts and autonomous skill selection reach the same workflow surface, erasing the intentional boundary;
4. multiple installed workflow skills can be selected or combined at the model's discretion;
5. package tests currently enforce the unsafe skill-and-router shape instead of the intended activation model.

`pi-game-dev` repeats this shape with 12 eight-line `/cg-*` prompts. Eleven are aliases or game-policy wrappers around generic `pi-workflow` operations; `cg-migrate-unity-docs-schema` is a Unity-specific operation whose canonical owner is `pi-unity`, not a reason for `pi-game-dev` to maintain a parallel prompt catalog. Its `game-dev-workflows` skill is also a broad, autonomously discoverable policy overlay for the generic workflows. Keeping either surface would repeat the same activation and duplication defect in another package.

Setting `disable-model-invocation: true` is not the target fix. It would preserve a skill-based workflow architecture that was intentionally removed and create alternate entry mechanisms. Complete generic workflows should not be skills, and game-development policy should not be exposed as an automatically selectable overlay on every generic workflow.

## Design Principles

1. **Prompts own activation.** A complete packaged workflow begins only from its named prompt or an equally explicit user request to execute that named workflow.
2. **References do not activate behavior.** Supporting Markdown can describe phases, templates, and policy, but reading it does not independently authorize or initiate a workflow.
3. **Tools do not imply workflow intent.** `workflow_preflight` validates capability routing for an already selected operation; availability or use of the tool is not evidence that a packaged workflow was invoked.
4. **Agents are implementation details.** `pi-agents` supplies optional definitions. Neither agent discovery nor the generic `using-subagents` skill grants authority to choose a packaged workflow.
5. **No hidden alternate entry point.** Do not replace the current skill with a renamed, hidden, or split collection of workflow-entry skills.
6. **Explicit mutation remains required.** Prompt activation does not relax target, mutation-action, VCS, tracker, publication, or user-authorization rules.
7. **Provider neutrality remains intact.** Restoring prompt ownership must not reintroduce Unity, Plastic, Codecks, or other provider-specific branches into `pi-workflow`.
8. **One owner per command.** `pi-game-dev` must not alias, wrap, decorate, or duplicate the generic `pi-workflow` command set. Future game-dev resources need their own domain-specific purpose and command names.
9. **Domain operations live with domain owners.** A Unity migration prompt belongs in `pi-unity`; tracker, VCS, engine, and artifact operations remain with their owning packages.

## Proposed Architecture

### Canonical prompts

Each file in `pi-workflow/prompts/` becomes the authoritative entry point for its operation:

- `plan.md`
- `work.md`
- `review.md`
- `review-resolve.md`
- `resolve-todo.md`
- `triage.md`
- `changelog.md`
- `loop.md`
- `loop-existing-plan.md`
- `compound.md`
- `groom-docs.md`

Each prompt must include:

- the workflow's purpose and input contract;
- an explicit intent guard distinguishing execution from discussion, quotation, examples, and documentation requests;
- read-versus-mutate behavior;
- required target resolution and applicable `workflow_preflight` call shape;
- ordered phases and stop conditions;
- evidence, validation, fallback, and output requirements;
- narrowly scoped delegation rules where applicable;
- links or identifiers for supporting policy only when those resources have a deterministic package-owned loading mechanism.

The prompt must not say to load or use a workflow skill.

### Supporting guidance

Move reusable files currently nested beneath `skills/workflow-orchestration/references/` to a non-skill package-owned location such as `pi-workflow/references/` when they remain useful as public documentation or extension-owned resources.

Prompt templates do not provide a native relative-include mechanism. Therefore, do not leave essential execution semantics accessible only through an unresolved package-relative path. Use one of these approaches per resource:

1. place controlling, concise instructions directly in the owning prompt;
2. keep non-controlling templates or explanatory material as public references when the prompt can operate correctly without loading them;
3. if deterministic lazy loading is needed, expose a bounded package-owned reference reader with stable resource IDs, size limits, provenance, and no workflow-activation semantics.

Prefer direct prompt ownership over adding another model-callable tool. A reference reader is justified only when prompt size or shared templates make direct inclusion materially worse, and tests must prove the prompt remains the activation authority.

### Preflight runtime

Retain `workflow_preflight` and the provider contracts. Clarify in its model guidance and public documentation that it:

- preflights a workflow stage already requested by the user or an active prompt;
- never selects a workflow on the user's behalf;
- never treats generic task similarity as workflow invocation;
- performs no requested mutation itself;
- does not grant agents authority to enter other workflows.

Do not add an approval token merely to solve workflow activation. The defect is discoverability and routing of the complete workflow, not preflight's mutation contract.

### Game-development package

`pi-game-dev` should not publish the current `/cg-*` prompt aliases or the broad `game-dev-workflows` skill. Remove those resources from its Pi manifest, packed inventory, documentation, tests, configurator catalog, and active compatibility claims.

Keep frozen legacy prompt payloads and compatibility maps only when they are still required as historical/read-only inputs for migration diagnostics. They must not be registered as active prompt templates. Keep generic compatibility tools only where a separately justified consumer cutover requires them; do not let tool compatibility imply ownership of prompt aliases.

Future `pi-game-dev` prompts and skills are allowed only for operations that are intrinsically game-development-specific and have no canonical owner elsewhere. Examples could include a future playtest-session workflow or authored-content audit. They must use distinct domain names, define their own intentional activation contract, and compose generic capabilities without recreating `/plan`, `/work`, `/review`, or other `pi-workflow` commands. Unity-only operations belong in `pi-unity`, not `pi-game-dev`.

### Agent packages

Keep `pi-agents` free of workflow-entry skills and prompts. Its agent definitions and review-routing references remain supplementary resources selected by an active root workflow.

Keep `pi-subagents/skills/using-subagents` limited to delegation mechanics. It must not state or imply that the agent may autonomously choose `/plan`, `/work`, `/review`, or another packaged workflow. Agent availability is not workflow intent.

## Progress Tracking

This ledger is authoritative for this plan's phase state. Update it with each lane handoff and do not repeat checked work unless a concrete regression or contract gap is documented. Detailed checklist boxes below remain the requirement-level record.

- [x] **Phases 1-3 — W1 `pi-workflow` activation contract, prompt rewrite, and skill removal:** complete and locally integrated into `pi-workflow/main` at `044ccef` from task branch `fix/prompt-owned-bounded-workflows`. Do not recreate or rework this lane in W2-W5. Evidence: 47/47 tests, focused activation/prompt-contract tests, live Pi activation checks, pack inventory of 11 prompts/26 references/0 skills, secret scan, and specialist-remediation verification.
- [ ] **Phase 4 — W2 `pi-game-dev` removal:** blocked after implementation commits `0be92ab` and `7c3524b` on `fix/remove-duplicate-workflow-surfaces`. Focused tests, pack inventory, diff check, and secret scan passed; full `npm test` remains blocked solely by the external `pi-unity` compatibility artifact's CRLF raw-byte materialization versus its pinned LF frozen blob. Do not alter frozen hashes or bytes in this lane.
- [x] **Phase 5 — Supporting surfaces:** complete. `workflow_preflight` W1 guidance is complete; W3 integrated `pi-subagents/main@af1ac3b` and W4 integrated `pi-agents/main@ab4ed07` with their non-activation/bounded-delivery contracts.
- [ ] **Phase 6 — Metadata and documentation:** in progress. W1/W3/W4 documentation is complete; W2 implementation documentation is on its blocked task branch, W5 catalog work and final workspace stale-claim checks remain.
- [ ] **Phase 7 — Validation:** in progress. W1/W3/W4 validation and W2 focused validation are complete; W2's external raw-byte gate, W5 validation, and final integrated inventory checks remain.
- [ ] **Plan acceptance:** blocked on the externally blocked W2 gate, W5, and cross-package integration.

### W1 completion boundary

Later agents must treat `pi-workflow/main@044ccef` as the completed activation/lifecycle contract. W3 and W4 consume it; W2 operates only in `pi-game-dev`; W5 consumes validated inventories. If a later lane finds a concrete W1 defect, report the exact contract gap to the coordinator rather than silently reopening checked W1 work.

## Implementation Plan

### Phase 1: Define and test the activation contract

- [x] Add a concise activation contract to `pi-workflow` tests before reshaping resources.
- [x] Assert that `package.json` publishes extensions and prompts but no skills.
- [x] Assert that no `skills/workflow-orchestration/SKILL.md` is packed or required.
- [x] Assert that no canonical prompt contains `workflow-orchestration`, `Use the ... skill`, or `/skill:` routing.
- [x] Assert that every canonical prompt contains an explicit execution-intent guard.
- [x] Add fixtures covering direct invocation, a command mentioned in prose, a quoted command, a request to explain a command, and an ordinary task resembling a workflow.
- [x] Define the expected result for each fixture: only direct/unmistakable invocation enters the packaged workflow.

### Phase 2: Restore prompt-owned workflows

- [x] Rewrite each canonical prompt as a complete, provider-neutral entry point rather than an eight-line router.
- [x] Adapt relevant structure from the frozen legacy prompts without copying game-development-specific branches into the generic package.
- [x] Preserve `$ARGUMENTS`, descriptions, and argument hints.
- [x] Restore explicit missing-input behavior: ask for the required goal, scope, plan, todo, or candidate rather than guessing.
- [x] Include workflow-specific phase ordering, evidence expectations, validation requirements, and output shape.
- [x] Encode Fast, Default, and Thorough depth where review or remediation behavior applies, using Default for ordinary execution language.
- [x] In Default mode, allow at most one justified specialist, one accepted-finding remediation pass, direct focused verification, and one final validation pass; a second broad review or material scope expansion requires a user checkpoint unless a new P1 risk requires escalation.
- [x] Require a separate explicit mutation request where a normally read-only workflow can optionally write to a tracker or workspace.
- [x] Keep delegation conditional and bounded; sequential fallback must run the same required checks and disclose reduced breadth.

### Phase 3: Remove the workflow skill and relocate references

- [x] Delete `pi-workflow/skills/workflow-orchestration/SKILL.md`.
- [x] Remove `pi.skills` from `pi-workflow/package.json` and remove `skills` from the packed `files` list unless another non-workflow skill is deliberately added later.
- [x] Relocate still-useful reference and template files from the skill directory to `pi-workflow/references/`.
- [x] Remove redundant guidance that is now concise enough to live directly in a prompt.
- [x] Ensure relocated references are public, provider-neutral, and included by `npm pack --dry-run` only when intentionally package-facing.
- [x] Do not introduce a hidden or renamed replacement workflow skill.

### Phase 4: Remove duplicated game-development workflow surfaces

- [ ] Delete the 12 active prompt templates under `pi-game-dev/prompts/`; do not replace the generic aliases with renamed wrappers.
- [ ] Delete `pi-game-dev/skills/game-dev-workflows/SKILL.md` and its discoverable skill directory.
- [ ] Remove `pi.prompts` and `pi.skills` from `pi-game-dev/package.json` while no genuinely package-specific resources exist; remove `prompts` and `skills` from the packed `files` list when no public files remain there.
- [ ] Move any still-required Unity migration command to its canonical `pi-unity` owner only if that owner does not already expose the operation; do not preserve `cg-migrate-unity-docs-schema` as an active `pi-game-dev` alias.
- [ ] Preserve frozen legacy prompt bytes only as non-discoverable compatibility/reference fixtures where cutover tooling still requires them.
- [ ] Update `pi-game-dev` tests so they assert absence of active `/cg-*` prompts and workflow skills rather than enforcing 12 compatibility entry points.
- [ ] Revisit cutover diagnostics that currently treat `/cg-*` ownership as part of the new profile; remove new-profile alias ownership while retaining detection of an actually installed legacy package.
- [ ] Keep `pi-game-dev` ready for future domain-specific resources without publishing placeholders or generic policy overlays.

### Phase 5: Tighten supporting surfaces

- [x] Update `workflow_preflight` prompt guidance to say it supports an already active/requested workflow and does not initiate one.
- [ ] Review `pi-agents/references/review/` and agent definitions for wording that could independently route into complete workflows; implement the delivery dispositions and bounded reviewer contract from the related bounded-review plan without adding workflow activation behavior.
- [ ] Update `pi-subagents/skills/using-subagents/SKILL.md` with both the non-activation boundary and the related plan's Default one-specialist/no-recursive-review policy after the `pi-workflow` contract is stable.

### Phase 6: Update package metadata and documentation

- [x] Update `pi-workflow/README.md` to describe prompts—not a skill—as canonical workflow entry points.
- [x] Document the activation boundary and include examples of invocation versus discussion.
- [x] Update `pi-workflow/CHANGELOG.md` under `## Unreleased` without changing the package version.
- [ ] Update `pi-game-dev/README.md`, `CHANGELOG.md`, and `docs/legacy-result-mapping.md` to remove claims that the package owns 12 active `/cg-*` entry points or a generic workflow policy skill.
- [ ] Describe `pi-game-dev` as an extension/capability profile with reserved space for future uniquely game-development-specific prompts and skills.
- [ ] Update `pi-configurator/catalog/toolkit-catalog-v1.json` to remove the `workflow-orchestration` skill, all `pi-game-dev` `/cg-*` prompts, and `game-dev-workflows`; retain the canonical `pi-workflow` prompts and tool.
- [ ] Update catalog-generation sources or scripts rather than only patching derived catalog output when applicable.
- [ ] Search workspace documentation and inventories for stale claims that `pi-workflow` publishes a workflow skill or `pi-game-dev` publishes generic workflow aliases.
- [ ] Preserve frozen legacy compatibility payloads byte-for-byte when retained; they are historical/reference inputs, not active canonical resources to rewrite.

### Phase 7: Validation

- [x] Run `npm test` from `pi-workflow/`.
- [x] Run `npm pack --dry-run` from `pi-workflow/` and inspect the complete file list for removed skill content, intended prompts, references, fixtures, and absence of private workspace material.
- [ ] Run relevant `pi-configurator` catalog tests after updating the resource inventory.
- [ ] Run relevant `pi-game-dev` package, cutover-auditor, and packed-install tests to verify that no active generic workflow prompts or skills are registered.
- [x] Scan changed package source, prompts, references, tests, fixtures, README, changelog, manifest, and lockfile for secrets or machine-specific data before release preparation.
- [x] Perform behavioral checks in an isolated Pi session with the package loaded:
  - ordinary "help me plan this" prose does not autonomously activate the packaged `/plan` workflow;
  - asking "what does `/work` do?" produces an explanation only;
  - quoting `/review` in documentation does not run review;
  - invoking `/plan <goal>` runs the complete plan workflow;
  - invoking `/work <plan>` runs the complete work workflow;
  - an active workflow may use `workflow_preflight` and applicable agents without entering unrelated workflows.

## Test Strategy

### Structural tests

- Manifest has no `pi.skills` entry.
- Package has no discoverable `workflow-orchestration` skill.
- Every expected canonical prompt exists and preserves its command name.
- No prompt routes through a skill.
- The configurator catalog contains no workflow skill resource and no active `pi-game-dev` `/cg-*` prompt or `game-dev-workflows` skill resources.
- `pi-game-dev` manifest and packed tarball expose no prompt or skill directories while the package has no uniquely game-development-specific resources.
- Frozen compatibility resources retain their recorded hashes and map entries when still required as non-discoverable historical inputs.

### Prompt contract tests

Use deterministic text/fixture checks for non-negotiable policy:

- explicit invocation required;
- mention, quotation, example, and explanation are non-execution cases;
- root-only delegation;
- no nested workflow launch by delegated agents;
- read-only defaults for planning and review;
- exact target and mutation action for mutations;
- preflight does not perform the operation.

Avoid relying only on source-string checks for overall quality. Add behavioral evaluations comparing ordinary prose and explicit prompt invocation so the regression is observable at the model-behavior level.

### Runtime regression tests

Existing provider arbitration, target scoping, expected-provider failure, readiness, lifecycle, and mutation-intent tests must continue to pass unchanged unless wording-only assertions require updates. Removing the skill must not weaken runtime safety.

## Acceptance Criteria

1. Installing `@aefree/pi-workflow` exposes canonical workflow prompts and `workflow_preflight`, but no complete workflow skill.
2. The model's available-skills list contains no `workflow-orchestration` entry from this package.
3. `/plan`, `/work`, `/review`, and the other canonical prompts contain enough controlling instructions to execute their workflows without loading a workflow skill.
4. Mentioning, quoting, documenting, or asking about a workflow command does not execute it.
5. Ordinary tasks that resemble planning, work, or review do not automatically opt into the packaged workflow solely because of semantic similarity.
6. Supporting references, tools, and agents cannot independently authorize or initiate another packaged workflow.
7. `workflow_preflight` retains target-scoped provider routing and explicit mutation intent while remaining non-executing and non-activating.
8. `pi-agents` remains a supplementary definition package with no workflow-entry skill.
9. Installing `pi-game-dev` adds no `/cg-*` aliases, no duplicate generic workflow prompts, and no broad game-development workflow skill.
10. Future `pi-game-dev` prompts or skills must own a distinct game-development-specific operation and must not wrap or decorate a `pi-workflow` command.
11. Unity-specific commands are owned by `pi-unity`, including schema migration entry points where retained.
12. Structural tests, runtime tests, behavioral activation checks, package tests, and dry-run packing pass.
13. Documentation and configurator inventory accurately reflect the single-owner, prompt-owned architecture.

## Non-Goals

- Removing `workflow_preflight` or weakening provider arbitration.
- Removing the generic `using-subagents` delegation skill.
- Preventing agents from performing ordinary planning, implementation, or review when directly requested outside packaged commands.
- Reintroducing all game-development-specific legacy text into `pi-workflow`.
- Preserving active `/cg-*` aliases solely for backward compatibility; compatibility data may remain non-discoverable, but duplicate prompt entry points are intentionally removed.
- Designing speculative replacement prompts or skills for `pi-game-dev` before a distinct domain-specific use case exists.
- Rewriting frozen compatibility payloads.
- Adding workflow approval tokens or a new authorization subsystem.
- Pushing, non-fast-forward or cross-lane merging, releasing, publishing, or versioning packages as part of this implementation plan. Repository-local task-branch management, commits, and verified fast-forward integration are authorized by the coordination plan.

## Risks and Mitigations

### Prompt duplication

Moving controlling instructions out of one shared skill may duplicate invariants across prompts. Keep a small tested activation-and-safety block consistent across entry prompts, while allowing operation-specific phases to remain local. Duplication is preferable to restoring an autonomously invokable workflow surface.

### Inaccessible references

Prompt-relative package references are not automatically resolvable like skill-relative references. Essential behavior must remain in the prompt. If a bounded reader is introduced, it must expose stable IDs and provenance, and references must remain supporting data rather than activation instructions.

### Behavioral ambiguity

Users may explicitly ask to "run the work workflow" without typing `/work`. Treat unmistakable named execution intent as valid, but do not infer it from generic verbs such as plan, work, review, fix, or continue. Behavioral fixtures should cover this distinction.

### Compatibility removal

Removing active `/cg-*` aliases is an intentional break from the temporary compatibility-profile design. Update cutover diagnostics, docs, tests, and catalog inventory together. Preserve frozen payloads only for audit/history needs, and direct users to the single canonical `pi-workflow` command names rather than maintaining two routable command sets.

## Rollout

Implement this as unreleased corrective work under the coordination plan. Assigned agents may manage task branches, make local commits, and fast-forward completed work into their recorded local integration branch under the coordination plan. Do not bump versions. The implementation work stops after package-local and integrated validation; distribution, release cutover, cross-lane or non-fast-forward merges, publication, and pushes remain outside this plan. Any later coordinated release may include the correction with the modular decomposition, but implementation must not publish an intermediate skill-based workflow architecture.
