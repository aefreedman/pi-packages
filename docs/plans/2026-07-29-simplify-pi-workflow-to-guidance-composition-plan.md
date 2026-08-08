---
title: "Simplify Pi Workflow to Guidance Composition"
status: "done"
packages:
  - "pi-workflow"
  - "pi-unity"
  - "pi-plastic"
  - "pi-codecks"
  - "pi-subagents"
  - "pi-package-references"
  - "pi-capability-registry"
tags:
  - "refactor"
---
# Simplify Pi Workflow to Guidance Composition

## Summary

Reduce `@aefree/pi-workflow` to the behavior demonstrated to add value: prompt-owned workflows plus target-aware composition of package-supplied guidance. Remove the operational preflight gate, VCS arbitration, mutation routing, owning-tool readiness duplication, provider-ID directives, and delegation-runtime reporting.

An explicitly activated prompt such as `/work` will resolve relevant targets and ask the workflow composition service which installed guidance contributors apply. Contributors may return bounded purpose-specific guidance with package/resource provenance. Composition failures are coverage gaps, not permission decisions and not reasons to bypass or block independently available owning tools.

Owning packages remain responsible for their operations. Plastic tools validate Plastic targets and `cm`; Codecks tools validate tracker targets and credentials; Unity tools validate exact project copies and lifecycle state; publication and other mutation tools validate their own requests.

## Motivation and evidence

Recent sessions under `<Unity-project-workspace>` showed both sides of the current design:

- Target-aware guidance composition worked: `/work` detected `engine.unity`, loaded `guidance/unity/work`, and returned the content with non-truncated provenance.
- Operational preflight added false gates: `vcs.plastic-scm` was rejected while the installed `vcs.plastic` package and Plastic tools were functional; activation gating rejected valid continuation calls; Codecks tracker preflight rejected targets even though the owning Codecks behavior was available; `workspace_edit` preflight returned no provider or guidance evidence.

The provider package currently supplies both the owning tools and the internal provider ID that an agent is expected to reproduce. Requiring that ID as an input reverses the useful information flow. Contributor IDs should be discovered outputs used for provenance, not model-authored prerequisites for using an already loaded tool.

## Goals

- Preserve explicit prompt-owned activation for `/work`, `/plan`, `/review`, and the other canonical workflows.
- Preserve target-aware discovery and loading of applicable package guidance.
- Preserve bounded content, package/version/resource provenance, deterministic ordering, cancellation, and honest coverage-gap reporting.
- Make contributor IDs runtime-discovered output only.
- Ensure guidance composition never grants mutation authority and never blocks an independently available owning tool.
- Remove duplicate readiness checks and routing decisions from `pi-workflow`.
- Keep package integrations optional: provider packages must continue to load and function without `pi-workflow` installed.
- Update every package that implements or consumes the current workflow contracts.

## Non-goals

- Replacing `pi-package-references` or changing its exact package-qualified reference-reading contract.
- Centralizing all package guidance in `pi-workflow`.
- Changing the safety validation performed by Plastic, Codecks, Unity, repository-search, publication, or other owning tools.
- Adding mutation approval tokens or treating composition as authorization.
- Changing normal direct subagent behavior.
- Publishing packages, pushing branches, or bumping versions as part of implementation; release preparation remains separately authorized.

## Execution strategy: unblock first, then parallelize

Use one root/orchestrator session. Only the root calls `subagent_list` or `subagent`; delegated workers must not delegate again, start packaged workflows, commit, push, publish, change versions, mutate trackers, or edit this parent coordination plan. At execution start, resolve the installed agent names and exact GPT-5.6 model identifiers with `subagent_list(includeModels=true)`.

### Coordinator progress tracking

The root/coordinator owns this plan as the live execution ledger:

- [x] Before each wave, record its starting package branches/statuses and confirm no overlapping unrelated changes.
  - Wave 0 start (2026-07-29): clean child worktrees; branches `pi-workflow:restore-work-workflow`, `pi-unity:optional-workflow-composition`, `pi-plastic:main`, `pi-codecks:optional-workflow-composition`, and `pi-subagents:optional-workflow-composition`. No overlapping unrelated changes found.
- [x] After each delegated handoff, inspect the exact diff and evidence before changing any checkbox.
  - Wave 0: coordinator inspected the exact `pi-workflow` source, prompt, documentation, generated-output, and focused-test diff before reconciliation.
- [x] Mark an item `[x]` only when its implementation and specified focused validation are complete; do not mark delegated work complete merely because an agent returned.
- [x] Leave blocked or partial items unchecked and add a concise indented note with the blocker, evidence, and next action.
- [x] Update wave-level and package-level checkboxes immediately after verification so a restart or coordinator handoff can resume from the plan without reconstructing progress from chat.
- [x] Record accepted/rejected Sol findings and completed Terra remediation beside the affected checklist items.
  - Sol accepted two P2 findings: model-visible tool content omitted loaded guidance (Phase 2 adapter), and Unity `/validation` was unreachable under exact-purpose selection (Phase 4). Terra remediation added bounded guidance/provenance/gap text to the tool content channel and merged validation into `guidance/unity/work`; focused and full regressions passed. Sol rejected retained operational inputs, load-all fallback, standalone dependency regression, owning-tool safety loss, and stale provider-ID concerns.
- [x] At each user checkpoint, save a concise execution note in this plan containing completed waves, current branches/SHAs when relevant, validation, intentional skips, and the exact next wave.
- [x] The coordinator alone updates the completion record; child agents return bounded evidence and never race on the parent plan.

Use **Terra** for implementation lanes and **Sol** for the single planned review:

- implementation default: the best matching implementation agent (or `general`) with the exact available `gpt-5.6-terra` identifier and `thinking="high"` for the core contract, `thinking="medium"` for bounded child-package migrations;
- review default: the best matching architecture/code-review agent with the exact available `gpt-5.6-sol` identifier and `thinking="high"`;
- the root owns sequencing, cross-package synthesis, acceptance of review findings, final validation, and user checkpoints.

### Wave 0 — Remove the blocking surface first

Before designing or migrating the replacement contracts, make one narrow `pi-workflow` change that prevents a fresh Pi session from seeing or invoking the problematic operational gate:

- [x] In `pi-workflow`, remove `workflow_preflight` from the registered/active agent-facing tool surface, including `/workflow-preflight`, `PI_WORKFLOW_PREFLIGHT`, active-tool mutation, TUI rendering, and model-facing tool guidance.
- [x] Preserve the old contracts/runtime/provider registries temporarily so already-installed sibling packages can still load during the coordinated migration; they are inert once no active tool invokes them.
- [x] Do not introduce `workflow_guidance` in this wave and do not combine this checkpoint with the larger contract rewrite.
- [x] Keep canonical prompts operational when preflight is unavailable. If a prompt has an unconditional preflight instruction, make only the minimum edit needed to treat the missing tool as a non-blocking absence; the full prompt rewrite remains Wave 3.
- [x] Add/update focused adapter and activation tests proving a fresh extension load does not expose `workflow_preflight` and ordinary/direct owning-tool work is not blocked by its absence.
- [x] Run the focused `pi-workflow` build/tests needed to validate extension registration and prompt fallback; record broader tests intentionally deferred because they still describe the soon-to-be-retired contract.
  - Verified 2026-07-29: `npm run build`; focused activation/registration tests 6/6; packed workflow/reference compatibility 1/1; `git diff --check`; bounded negative scan found no `workflow_preflight`, `PI_WORKFLOW_PREFLIGHT`, or `workflow-preflight` in `src/pi`, `prompts`, or `dist/pi`. Full tests intentionally deferred because runtime, package-shape, prompt-contract, and behavioral eval assertions still describe the contract retired in later waves.

Delegate this as one bounded Terra implementation task scoped to `pi-workflow/src/pi/register.ts`, directly affected prompt fallback text, and directly affected tests/docs. The root inspects the exact diff and validates the first-wave invariant: **a fresh session cannot call or be stopped by operational preflight, while sibling packages can still load**. Reserve the single planned Sol specialist review for the reconciled multi-package result in Wave 4.

### Mandatory user restart checkpoint

Stop after Wave 0 and report:

- exact changed paths;
- proof that `workflow_preflight` is absent from the active tool surface;
- focused test results and deferred checks;
- confirmation that old provider registrations may still exist but have no active workflow caller.

The user then shuts down stale Pi sessions and starts a fresh Pi process/session from the updated local package. Do not begin the contract-removal waves until the user confirms the fresh session no longer exposes or trips over preflight. A commit is not required for local reload, and no commit/push is implied by this checkpoint.

**Wave 0 checkpoint (2026-07-29):** Complete on `pi-workflow:restore-work-workflow` without commit or push. Changed `src/pi/register.ts`, generated `dist/pi/register.*`, all 11 canonical prompts, `tests/wave0-registration.test.mjs`, `README.md`, `docs/how-preflight-works.md`, and `CHANGELOG.md`. Old v1 service/provider registrations remain programmatically available but no fresh agent-facing caller is registered.

**Restart confirmation (2026-07-29):** Work resumed from a fresh root session whose active tool surface does not expose `workflow_preflight`; Wave 1 is authorized to proceed. Wave 1 start: `pi-workflow:restore-work-workflow` contains only the verified Wave 0 changes; `pi-unity:optional-workflow-composition`, `pi-plastic:main`, `pi-codecks:optional-workflow-composition`, and `pi-subagents:optional-workflow-composition` are clean. No overlapping unrelated child-package changes found.

### Wave 1 — Build the guidance-only core

After restart confirmation, delegate one Terra implementation lane in `pi-workflow` for Phase 1 and the guidance-core portion of Phase 2 below:

- finalize the `workflow_guidance`, `WorkflowGuidanceContributorV1`, and `WorkflowGuidanceServiceV1` contracts;
- replace the operational v1 contract with guidance-only composition and deterministic tests;
- retain no operational gate or compatibility adapter;
- produce a bounded handoff with changed files, contract/export names, tests, and migration notes for sibling packages.

The root validates the core contract before releasing dependent child-package lanes. This creates a deliberate short-lived coordinated workspace state in which unmigrated child-package source still imports the replaced v1 contract. Do not start another Pi session or claim cross-package green status between Wave 1 and Wave 3; the already restarted Wave 0 session may remain open because its old child modules were loaded before the contract replacement. Complete all child migrations and reconciliation before the next fresh-session validation.

### Wave 2 — Parallel child-package migrations

Once Wave 1 contracts are stable, run four path- and repository-isolated Terra tasks in parallel:

1. **Unity lane — `pi-unity`:** execute Phase 4 and migrate only the Unity guidance contributor.
2. **Plastic lane — `pi-plastic`:** execute Phase 5 and remove workflow integration without replacement while preserving repository-search policy and owning tools.
3. **Codecks lane — `pi-codecks`:** execute Phase 6 and remove workflow integration without replacement while preserving skills and owning tools.
4. **Subagents lane — `pi-subagents`:** execute Phase 7 and remove the workflow runtime bridge while preserving direct delegation behavior.

Every lane must stay inside its child repository, preserve unrelated changes, update its own tests/docs/manifest/lockfile as required, and return changed paths plus focused and normal validation. A lane stops rather than editing `pi-workflow`, another child package, or parent documentation.

### Wave 3 — Prompt, documentation, and integration reconciliation

After the four child handoffs, delegate one Terra lane in `pi-workflow` for Phase 3 and remaining Phase 2/8 cleanup: replace prompt calls with `workflow_guidance`, remove retired contracts/runtime/tests/references, reconcile exports/docs/evals, and consume the stable Unity contributor contract. The root handles parent-plan reconciliation and checks every child handoff before cross-package validation.

### Wave 4 — One Sol review and bounded remediation

After all implementation lanes pass their package-local checks, delegate one Sol review across the exact changed surfaces. The review is read-only and must focus on:

- accidental retention of operational blocking or provider-ID inputs;
- incorrect guidance applicability/selection, load-all fallback, truncation, cancellation, or provenance;
- standalone loading of Unity, Plastic, Codecks, and Subagents without `pi-workflow`;
- loss of owning-tool safety caused by removing duplicated workflow checks;
- stale exports, prompts, references, package metadata, or tests that still advertise preflight.

The Sol reviewer returns severity, exact evidence, and `must-fix-now`, `follow-up`, `rejected`, or `blocked` disposition recommendations. The root accepts/rejects findings. Use Terra for one bounded parallel remediation wave only when accepted findings are repository-isolated; otherwise remediate sequentially. Do not request a second broad review without a new user checkpoint.

### Wave 5 — Final validation and handoff

Run package-local normal tests and pack inspections from each changed manifest root, then perform bounded cross-package negative scans and a fresh-session smoke check. The final handoff records implementation lanes, review findings/dispositions, validation, intentionally skipped provider-backed work, and any separately unauthorized commits/pushes/releases.

## Package boundaries

### `pi-package-references` remains the exact-reference reader

`@aefree/pi-package-references` continues to provide `read_package_reference`, public package mounts, bounded reads, containment checks, and package/resource provenance. Canonical prompts continue to use it when they know the exact package and path, such as the generic `pi-workflow` work and review references.

No implementation change is currently required in `pi-package-references`. Its tests should be run only if shared contracts or registration behavior are touched unexpectedly.

### `pi-workflow` remains the workflow and composition owner

`@aefree/pi-workflow` continues to own:

- canonical prompt commands and activation guards;
- generic workflow references and templates;
- workflow-purpose names;
- a small guidance-contributor contract;
- a session-scoped guidance-composition service;
- an agent-facing composition tool;
- deterministic contributor applicability, guidance loading, provenance, and optional-gap reporting.

It no longer owns operation-scoped VCS selection, mutation routing, tracker/publication readiness, workspace-edit preflight, provider-ID directives, or agent execution runtime discovery.

### Provider packages own applicability and guidance

`pi-unity` keeps its optional workflow integration, but it becomes a guidance contributor rather than an operational provider. Its normal tools remain independent and authoritative for operation-specific validation.

`pi-plastic` removes its current workflow provider without registering a replacement contributor. Its repository-search policy remains an independent executable integration, while raw Plastic tool usage remains owned by the `using-plastic` skill and `plastic_*` tool metadata. A future conventions-only `guidance/plastic/work` contribution may be added when a concrete workflow-level convention is identified; this refactor does not invent placeholder guidance.

`pi-codecks` also removes its current workflow provider without registering a replacement contributor. The existing inline `guidance/codecks/work` content repeats Codecks skill/tool safety rather than a concrete canonical-workflow convention, and its UUID-only applicability caused false rejection of normal public references such as `$4xe`. Codecks skills and tool metadata remain the owners of resource lookup, untrusted-data handling, and explicit mutation intent. A future Codecks workflow contributor requires a separately identified workflow-level convention and must accept the user-facing applicability evidence appropriate to that convention without credential or lookup gating.

### `pi-subagents` no longer integrates through `pi-workflow`

The current `AgentExecutionRuntimeV1` bridge exists only so preflight can report or invoke workflow delegation state. Once guidance composition is the sole cross-package responsibility, this contract does not belong in `pi-workflow`. `pi-subagents` retains its direct `subagent` and `subagent_list` tools, trust checks, launch verification, and execution behavior without registering a workflow runtime.

## Proposed public model

Use the finalized guidance-composition names:

- agent-facing tool: `workflow_guidance`;
- contributor contract: `WorkflowGuidanceContributorV1`;
- service contract: `WorkflowGuidanceServiceV1`;
- registry role: guidance-contributor registry.

```ts
interface WorkflowGuidanceRequestV1 {
  readonly workflow: WorkflowNameV1;
  readonly targetPaths: readonly string[];
}

interface WorkflowGuidanceContributorV1 {
  readonly contractVersion: 1;
  readonly id: string;
  readonly owner: PackageIdentityV1;
  readonly resources: readonly PackageResourceRefV1[];
  detect(context, request: {
    workflow: WorkflowNameV1;
    targetPath: string;
    signal: AbortSignal;
  }): Promise<
    | { outcome: "applicable"; root?: string }
    | { outcome: "not_applicable" }
    | { outcome: "unavailable" | "error"; code: string; retryable: boolean }
  >;
  loadGuidance(context, request: {
    resourceId: string;
    purpose: WorkflowGuidancePurposeV1;
    maxChars: number;
    signal: AbortSignal;
  }): Promise<ProviderGuidanceResultV1>;
}
```

The composition result should contain:

- `outcome: "composed" | "composed_with_gaps"`;
- canonical targets;
- applicable contributor ID, package, version, and optional detected root;
- loaded resource ID, bounded content, and truncation;
- sanitized detection/loading gaps;
- no mutation action, provider directive, readiness, gate, authorization, or delegation mode.

Invalid request shapes remain ordinary validation failures. Contributor detection or loading failures become optional coverage gaps. There is no operational `blocked` result.

## Guidance selection rules

- [x] Preserve deterministic purpose-specific selection for resources ending in `/plan`, `/work`, `/review`, and other supported purposes.
- [x] Preserve additive `/general` and `/shared` resources only when contributors explicitly classify guidance that way.
- [x] Remove the compatibility fallback that loads every declared resource when no purpose-specific or common suffix exists.
- [x] Treat no matching purpose/shared resource as “no additional workflow guidance,” not a gap or degraded operation; normal package skills, tool guidance, and project instructions remain available.
- [x] Deduplicate resources by package, version, and resource ID.
- [x] Keep bounded per-resource content and explicit truncation.
- [x] Keep invocation-scoped cancellation and sanitized contributor failures.
- [x] Treat contributor IDs exclusively as discovered provenance.
- [x] Do not call an operation-readiness callback while composing guidance.

## Implementation plan

### Phase 1 — Freeze the desired behavior with tests

- [x] Add contract tests in `pi-workflow` for the reduced request/result and contributor shapes.
- [x] Add runtime tests proving matching Unity-like guidance is composed for exact targets.
- [x] Add runtime tests proving multiple applicable contributors compose deterministically.
- [x] Add tests for nonmatching, unavailable, throwing, missing-resource, truncated, duplicate, incompatible, and cancelled contributors.
- [x] Add tests proving an applicable contributor with no exact-purpose or explicitly shared resource contributes nothing without triggering load-all fallback or a coverage gap.
- [x] Add tests proving contributor detection/loading gaps produce `composed_with_gaps`, never an operational block.
- [x] Add tests proving no request field accepts `operation`, `mutationAction`, `expectedProvider`, `invocationOverride`, or `projectOverride`.
- [x] Preserve activation negative controls: ordinary work-like prose, quoted commands, and command explanations do not activate packaged workflows or call composition.

### Phase 2 — Replace preflight with guidance composition in `pi-workflow`

- [x] Introduce the reduced guidance contributor, request, result, provenance, registry, and service contracts.
- [x] Implement target canonicalization needed only for reliable applicability detection and provenance.
- [x] Implement deterministic applicable-contributor discovery and purpose-specific guidance loading.
- [x] Register the finalized agent-facing `workflow_guidance` tool.
- [x] Verify the Wave 0 removal left no `workflow_preflight` registration, `/workflow-preflight on|off|status` control, TUI surface, or model-facing tool guidance.
- [x] Verify the Wave 0 removal left no `PI_WORKFLOW_PREFLIGHT` behavior or preflight active-tool mutation.
- [x] Remove `WorkflowRequestV1`, operational preflight result/provenance, mutation actions, provider directives, and readiness contracts after all consumers migrate.
- [x] Remove `OperationScopedVcsServiceV1`, baseline Git detection, VCS arbitration, Git-root helpers, and their conformance surfaces when no remaining package uses them.
- [x] Delete `references/shared/operation-scoped-vcs.md` without moving its arbitration or readiness rules into generic workflow guidance. Owning Git/Plastic tools, package skills, and tool metadata remain responsible for operation-specific behavior.
- [x] Remove its inventory/package assertions and any prompt/runtime claims that depend on the deleted reference.
- [x] Remove tracker/publication required-provider routing and `workspace_edit` handling.
- [x] Remove `AgentExecutionRuntimeV1` resolution and delegation mode from composition results.
- [x] Delete `references/shared/agent-execution.md` without replacing it with another workflow reference or composition dependency. Users and projects may supply high-level agent-usage guidance through existing instruction, prompt, and skill mechanisms.
- [x] Remove its inventory/package assertions and any prompt/runtime claims that depend on the deleted reference.
- [x] Update exports, generated declarations, package shape tests, README, changelog `Unreleased`, and `docs/how-preflight-works.md` (replace or retire it rather than leaving stale architecture documentation).

### Phase 3 — Update every canonical prompt

- [x] Replace `workflow_preflight` instructions with one guidance-composition call after exact relevant targets are known.
- [x] State that composition supports only an already activated canonical prompt.
- [x] State that returned guidance supplements the controlling prompt and applicable project instructions.
- [x] State that unavailable optional guidance reduces documented coverage but does not block owning tools.
- [x] Remove exact mutation preflight requirements from `/work`, `/plan`, `/review-resolve`, `/resolve-todo`, `/loop`, `/loop-existing-plan`, `/compound`, `/groom-docs`, and other prompts.
- [x] Remove provider-ID and route-ledger requirements; retain a smaller guidance ledger containing contributors, resources, truncation, and gaps.
- [x] Keep explicit user authorization boundaries for commits, pushes, tracker changes, publication, deployment, and other external actions as prompt policy independent of composition.
- [x] Update prompt-contract and behavioral eval expectations so they observe guidance composition rather than operational preflight calls.

### Phase 4 — Migrate `pi-unity`

- [x] Replace `WorkflowProviderV1` with the reduced guidance contributor contract.
- [x] Retain exact Unity project applicability detection using validated `ProjectVersion.txt` evidence.
- [x] Retain `guidance/unity/plan`, `guidance/unity/work`, review, validation, bounded file reads, cancellation, and packed-copy coverage.
- [x] Remove the contributor `preflight` callback and all readiness result imports.
- [x] Ensure composition does not inspect Editor locks/processes or launch readiness; owning Unity tools continue to perform those checks.
- [x] Update optional workflow registration, tests, README, lockfile if dependency metadata changes, and changelog `Unreleased`.

### Phase 5 — Remove the current `pi-plastic` workflow provider

- [x] Remove `vcs.plastic` workflow-provider registration rather than replacing it with a guidance contributor.
- [x] Remove the inline `repository-search-ignore-policy` and `vcs-workflow` resources from workflow composition.
- [x] Remove provider-only marker detection, `cm status` readiness, operational preflight, guidance loading, and workflow contract types/tests that have no other current consumer.
- [x] Preserve `createPlasticRepositorySearchPolicyV1()` and its independent executable ignore/cloaking policy integration with repository search; do not translate that tool-specific behavior into `/work` prose.
- [x] Keep raw Plastic tool usage instructions in the `using-plastic` skill and `plastic_*` tool metadata.
- [x] Keep `plastic_status`, `plastic_checkin`, branch, diff, merge, and other Plastic tools solely responsible for operation-specific workspace and CLI checks.
- [x] Leave no empty contributor registration or placeholder resource. A future conventions-only `guidance/plastic/work` overlay requires a separately identified workflow-level need and focused coverage.
- [x] Remove the optional `@aefree/pi-workflow` peer/dev dependency if no remaining Plastic source or tests use it.
- [x] Update optional-integration tests, README, package metadata/lockfile, and changelog `Unreleased`.

### Phase 6 — Remove the current `pi-codecks` workflow provider

- [x] Remove `tracker.codecks` workflow-provider registration rather than replacing it with a guidance contributor.
- [x] Remove the inline `guidance/codecks/work` resource and its UUID-only workflow-target parser when no non-workflow consumer remains.
- [x] Remove provider-side credential readiness, tracker mutation gating, operational preflight, guidance loading, workflow contract types, and provider-specific tests that have no other current consumer.
- [x] Keep Codecks resource lookup, public short-reference handling, external-data distrust, and explicit mutation-intent rules in the `using-codecks` skill and Codecks tool metadata/validation.
- [x] Ensure direct Codecks tool selection and validation never depend on guidance composition success.
- [x] Leave no empty contributor registration or placeholder resource. A future Codecks workflow overlay requires a separately identified workflow-level convention, focused coverage, and applicability that does not require credentials or a preliminary lookup merely to load optional guidance.
- [x] Remove the optional `@aefree/pi-workflow` peer/dev dependency if no remaining Codecks source or tests use it.
- [x] Update optional-integration tests, package-validation expectations, README/testing docs, package metadata/lockfile, and changelog `Unreleased`.

### Phase 7 — Remove the `pi-subagents` workflow runtime bridge

- [x] Remove `AgentExecutionRuntimeV1` registration from `pi-subagents`.
- [x] Remove workflow runtime imports, optional registration lifecycle code, and workflow-runtime-specific tests.
- [x] Preserve direct `subagent`/`subagent_list` behavior, project-agent trust boundaries, launcher verification, cancellation, and child-process handling.
- [x] Remove the optional `@aefree/pi-workflow` peer/dev dependency if no tests or types still require it.
- [x] Update README, package metadata/lockfile, and changelog `Unreleased`.

### Phase 8 — Dependency and compatibility cleanup

- [x] Confirm `pi-unity` retains `@aefree/pi-workflow` only as an optional peer plus development dependency for contributor contracts, unless the contract is moved to a smaller dedicated package.
- [x] Confirm `pi-plastic`, `pi-codecks`, and `pi-subagents` remove `@aefree/pi-workflow` dependencies when their retired integrations are gone.
- [x] Evaluate whether guidance contracts belong long-term in `pi-workflow` or a focused composition package; do not expand scope unless migration evidence shows a real dependency-cycle or install problem.
- [x] Confirm `pi-package-references` requires no code change and continues to read generic exact references used by canonical prompts.
- [x] Confirm `pi-capability-registry` requires no code change; reuse it only for session-scoped contributor/service registration.
- [x] Search all package source, tests, prompts, docs, evals, manifests, and lockfiles for retired preflight, VCS arbitration, provider-readiness, and agent-runtime symbols.
- [x] Update parent workspace plans/research only where current documentation would otherwise direct future work toward the retired architecture; preserve historical records as historical rather than rewriting completed outcomes.

## Migration and compatibility strategy

The current exported `contracts/v1` surface is unreleased workspace code. `@aefree/pi-workflow` is private, npm lookup returned `404 Not Found`, and the user confirmed there are no other users or external consumers that require compatibility. Replace the operational v1 surface directly and migrate all known sibling packages in one coordinated change.

- [x] Replace `contracts/v1` coherently with the guidance-composition v1 contract rather than adding a parallel v2 or guidance compatibility layer.
- [x] Migrate all known sibling consumers before considering the coordinated change complete.
- [x] Delete retired operational contracts, registries, runtime code, exports, tests, and documentation.
- [x] Do not keep a compatibility adapter that preserves operational gating under the new composition name.
- [x] Require fresh Pi processes/sessions for integration validation so stale local extension registrations do not masquerade as contract defects.

## Validation

### `pi-workflow`

- [x] Run deterministic build and package tests from `pi-workflow/package.json`.
- [x] Run prompt activation/routing tests.
- [x] Run plan/work behavioral eval structure tests; run provider-backed behavioral trials only if explicitly selected and credentials/model use are intended.
- [x] Verify a Unity target returns Unity work guidance with package/resource/truncation provenance.
- [x] Verify ordinary direct work and direct Plastic/Codecks tool requests do not call workflow composition unless a canonical workflow prompt is active.
- [x] Verify no composition result can block a commit, checkin, tracker change, publication, or workspace edit.

### Provider packages

- [x] Run `pi-unity` deterministic tests, including workflow contributor and packed-copy tests, without launching Unity.
- [x] Run `pi-plastic` deterministic tests, including workflow-provider removal, workflow-absent loading, and retained repository-search policy coverage, without performing live Plastic mutations.
- [x] Run `pi-codecks` unit/package tests after removing its workflow provider, including workflow-absent loading and normal skill/tool behavior, without live Codecks mutations.
- [x] Run `pi-subagents` deterministic tests after removing workflow-runtime coverage; do not run unnecessary provider-backed delegated trials.
- [x] Re-run workflow-absent package-load tests for Unity, Plastic, and Codecks to preserve standalone operation.

### Package hygiene

- [x] Run each changed package's build/test command from its own manifest root.
- [x] Run `npm pack --dry-run` for each changed publishable package and inspect included files.
- [x] Run sensitive-information scans over changed source, prompts, references, tests, fixtures, docs, manifests, and lockfiles.
- [x] Run `git diff --check` in every changed child repository.
- [x] Do not bump versions or convert `Unreleased` sections until release preparation is explicitly requested.

## Acceptance criteria

- [x] Explicit `/work` against a Unity target composes and applies Unity-owned `/work` guidance with bounded provenance.
- [x] Multiple applicable guidance contributors compose deterministically without requiring the agent to name contributor IDs.
- [x] Contributor detection/loading failures are disclosed as optional coverage gaps and cannot block independently available tools.
- [x] `workflow_preflight`, mutation actions, provider directives, operation-scoped VCS arbitration, tracker/publication gates, workspace-edit preflight, and workflow delegation-runtime reporting are absent from the active `pi-workflow` surface.
- [x] Plastic tools work directly against nested Plastic workspaces without a workflow gate, internal provider-ID input, or shared operation-scoped VCS reference.
- [x] Codecks tools work directly for explicit Codecks requests without a workflow gate, workflow provider, or guidance contributor.
- [x] Unity tools retain their exact-copy and lifecycle safety checks independently of composition.
- [x] `pi-subagents` retains direct delegation behavior without a workflow runtime bridge, and `pi-workflow` no longer ships a shared agent-execution reference.
- [x] `pi-package-references` continues serving exact generic workflow references unchanged.
- [x] All changed packages pass deterministic tests, package-shape checks, and dry-run package inspection.

## Expected changed packages

| Package | Required change | Reason |
|---|---|---|
| `pi-workflow` | Yes, primary | Replace broad preflight/orchestration with guidance composition and update prompts/contracts/tests/docs. |
| `pi-unity` | Yes | Migrate `engine.unity` provider to guidance-only contributor and remove readiness callback. |
| `pi-plastic` | Yes | Remove the current workflow provider and dependency without replacement; preserve repository-search policy, skills, and owning Plastic tools. |
| `pi-codecks` | Yes | Remove the current workflow provider and dependency without replacement; preserve Codecks skills, tool metadata, and owning tool validation. |
| `pi-subagents` | Yes | Remove `AgentExecutionRuntimeV1` bridge and workflow dependency if otherwise unused. |
| `pi-package-references` | No expected code change | It already owns exact package-qualified reference reads; retain this complementary mechanism. |
| `pi-capability-registry` | No expected code change | Existing scoped registration is sufficient for guidance contributors and service discovery. |

## Completion record

- [x] Confirm implementation uses the finalized `workflow_guidance`, `WorkflowGuidanceContributorV1`, and `WorkflowGuidanceServiceV1` names and records the direct unreleased-v1 replacement in the completion handoff.
- [x] Record changed child-package branches and commits without integrating or pushing unless separately authorized.
- [x] Record deterministic validation and intentionally skipped provider-backed checks.
- [x] Record any remaining deprecated compatibility surface and its removal trigger.

**Completion handoff (2026-07-29):** Waves 1–5 completed without commits, pushes, version changes, tracker mutations, Unity launches, live Plastic mutations, or live Codecks calls. Branches remain `pi-workflow:restore-work-workflow`, `pi-unity:optional-workflow-composition`, `pi-plastic:main`, `pi-codecks:optional-workflow-composition`, and `pi-subagents:optional-workflow-composition`; all implementation is uncommitted. The direct unreleased-v1 replacement uses `workflow_guidance`, `WorkflowGuidanceContributorV1`, and `WorkflowGuidanceServiceV1`. Plastic, Codecks, and Subagents retain no workflow dependency; Unity retains only its optional guidance-contributor peer/development dependency. No deprecated operational compatibility surface remains.

The single Sol review accepted two P2 `must-fix-now` findings: model-visible tool content initially omitted loaded guidance, and Unity's separately declared `/validation` resource was unreachable under exact-purpose selection. Terra remediation now returns bounded model-visible guidance plus provenance/gaps through the tool content channel, and merges work-specific Unity validation rules into `guidance/unity/work` without restoring load-all fallback. Root inspection and focused/full regressions verified both fixes. All other reviewed concerns—retained operational inputs, load-all fallback, standalone dependency regressions, owning-tool safety loss, and stale provider-ID usage—were rejected with evidence; there were no follow-up or blocked implementation findings.

Validation completed from each manifest root: `pi-workflow` 32/32 deterministic tests plus packed cross-package Unity composition in both registration orders; full `pi-unity`, `pi-plastic`, `pi-codecks`, and `pi-subagents` deterministic suites; every package's dry-run pack inspection; Codecks packed credential-free smoke/manifest validation; every repository's `git diff --check`; bounded retired-symbol and sensitive-diff scans. The packed integration proves Unity `/work` guidance, including retained positive executed-test-count validation rules, composes for exact Unity targets and not for non-Unity targets. Provider-backed plan/work behavioral trials, live external services, and a GUI/TUI launch were intentionally skipped; deterministic fresh-session extension harnesses and neutral packed-install smoke tests covered registration, reverse load order, standalone loading, model-visible output, and shutdown cleanup. `pi-package-references` and `pi-capability-registry` required no source changes.
