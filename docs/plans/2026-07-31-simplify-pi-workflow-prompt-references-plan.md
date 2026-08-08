---
title: "Simplify Pi Workflow Prompt References"
status: "done"
packages:
  - "pi-workflow"
  - "pi-package-references"
tags:
  - "refactor"
---
# Simplify Pi Workflow Prompt References

## Summary

Reduce `pi-workflow` reference indirection by retaining package references only where policy is genuinely shared by multiple canonical prompts. Consolidate useful single-prompt guidance into its owning prompt without copying reference files verbatim, remove unreachable or redundant references, narrow public mounts and tests to the final retained surface, and update the stale `pi-workflow` example in `pi-package-references`.

**Selected detail:** Standard — the change is conceptually narrow but spans two independently versioned packages, prompt behavior, package-reference lifecycle registration, deterministic tests, behavioral-eval expectations, public documentation, and packed artifacts.

Remove the current output templates from `pi-workflow` rather than relocating them into `pi-project-artifacts`. Preserve concise semantic output requirements in the canonical prompts. Future target-aware formatting, validation, or rendering for persisted project artifacts is tracked separately in `docs/ideas/2026-07-31-add-target-aware-artifact-authoring-profiles.md` and does not block this cleanup.

## Scope, Constraints, and Non-Goals

### In scope

- Audit and resolve every Markdown reference under `pi-workflow/references/`.
- Retain `references/review-depth/guidance.md` as the currently demonstrated shared reference for `/work`, `/review`, `/loop`, and `/loop-existing-plan`.
- Move only materially useful single-consumer behavior and concise semantic output requirements into the owning canonical prompt, then delete the redundant source reference or template.
- Delete unreachable references rather than wiring them up merely to justify packaging.
- Remove current output-template files without moving them into `pi-project-artifacts`; track future target-aware artifact authoring separately.
- Reconcile the final reference inventory, public mounts, prompt reads, fallback behavior, tests, eval structure, docs, and packed contents.
- In `pi-package-references`, replace the `pi-workflow` Compound example and Compound-specific normalization fixture with neutral owner/path examples.
- Record changes under each package's existing `## Unreleased` section without changing package versions.

### Out of scope

- Implementing target-aware artifact authoring profiles, project-specific template composition, generic Markdown rendering, or new artifact creation tools; those are deferred to `docs/ideas/2026-07-31-add-target-aware-artifact-authoring-profiles.md`.
- Reintroducing a workflow skill or changing the prompt-owned slash-command activation boundary.
- Changing the `read_package_reference` public API, path normalization, lifecycle, security, or error contracts.
- Changing `workflow_guidance` composition behavior or provider contracts.
- Changing `pi-agents`' independently owned `references/review/delivery-policy.md` flow.
- Restoring content from retired `pi-compound-game-dev` repositories or compatibility payloads.
- Publishing, version bumps, pushes, cross-repository integration, or releases.

### Constraints

- Each child package is an independent repository; validation and commits run from that package's own manifest root.
- Preserve the pre-existing whitespace-only modification in `pi-workflow/prompts/compound.md` unless its owner explicitly includes it in the implementation change.
- Prompt safety, authority, mutation boundaries, owning-tool validation, and degraded behavior must remain complete after references are removed.
- Do not convert references into another layer of redirects or create a reference consumer solely to keep a file.
- Do not transplant whole references into prompts. Preserve only behavior that is not already expressed clearly by the controlling prompt.

## Current Evidence and Gaps

### Confirmed reference shape

- `pi-workflow/references/README.md:7-36` inventories 30 behavioral references. Current prompt-path tracing found one multi-prompt reference, 18 single-prompt references, and 11 references with no exact prompt consumer.
- `pi-workflow/references/review-depth/guidance.md:1-19` is the only current reference shared directly by multiple prompts.
- `/work`, `/review`, `/loop`, and `/loop-existing-plan` name that exact shared path in `pi-workflow/prompts/work.md:15-21`, `review.md:15`, `loop.md:15`, and `loop-existing-plan.md:17`.
- `/compound` names two Compound-only references at `pi-workflow/prompts/compound.md:22-27`.
- `/plan` names nine Plan-only references at `pi-workflow/prompts/plan.md:17-25`.
- `/work` names seven Work-only references in addition to review depth at `pi-workflow/prompts/work.md:15-17`.
- `pi-workflow/src/pi/register.ts:51-56` publicly mounts the Compound, Plan, Review Depth, and Work directories.
- `pi-workflow/tests/package-shape.test.mjs:23-105`, `prompt-contract.test.mjs:19-54`, and `packed-plan-reference.test.mjs:98-169` encode the current file, mount, and read topology.
- Plan and Work behavioral-eval structural tests still expect `read_package_reference` usage at `pi-workflow/tests/plan-behavioral-eval.test.mjs:37` and `work-behavioral-eval.test.mjs:47`.

### Cross-package consumption

- The workspace packages with direct `@aefree/pi-package-references` dependencies are `pi-agents`, `pi-package-development`, and `pi-workflow` (`pi-agents/package.json:31`, `pi-package-development/package.json:49`, `pi-workflow/package.json:70`).
- The bounded workspace scan found no sibling runtime consumer of `@aefree/pi-workflow`'s mounted Compound, Plan, Review Depth, or Work paths.
- `pi-agents` review agents consume their own package-qualified `references/review/delivery-policy.md`, for example `pi-agents/agents/review/cg-architecture-specialist.md:42`.
- `pi-package-development` skills explicitly use skill-relative reads for their package-owned references (`pi-package-development/skills/auditing-pi-packages/SKILL.md:18`, `preparing-pi-package-releases/SKILL.md:14`).
- `pi-unity`'s optional `pi-workflow` integration is through workflow-guidance contracts, not package-reference reads.

### `pi-package-references` cleanup evidence

- `pi-package-references/README.md:73` demonstrates the reader with `@aefree/pi-workflow` and `references/compound/guidance.md`, creating avoidable documentation coupling to a cleanup candidate.
- `pi-package-references/tests/contracts.test.mjs:5` uses the same Compound path only as a normalized-path fixture; it does not validate workflow behavior.
- Reader lifecycle, packed composition, and failure tests use synthetic owners and generic `references/` paths, so no reader contract change is required.

### Related authority and prior work

- `docs/plans/2026-07-29-audit-package-reference-consumers-plan.md` established that mounted, readable, or test-asserted files are not current consumers and requires every retained reference to have a named behavioral consumer.
- `docs/plans/2026-07-29-simplify-pi-workflow-to-guidance-composition-plan.md` already removed unrelated workflow preflight and orchestration references; this plan must not restore those boundaries.

### Supplemental guidance

- `workflow_guidance` returned no matching contributor resources and no optional gaps.
- Loaded package planning guidance, bounded research guidance, Standard detail criteria/template, and formatting guidance completely through `read_package_reference`.

### Evidence gaps

- Future target-aware project artifact authoring is not implemented and is intentionally outside this cleanup; current prompts must remain capable of producing generic Markdown from their semantic contracts.
- Provider-backed Plan and Work behavioral evals were not run during planning; their runners and deterministic structural tests were inspected only.
- No npm tests or pack dry-runs were run because this was a read-only planning pass.

## Proposed Design and Ownership

### Retention rule

A packaged behavioral reference remains only when all of the following are true:

1. two or more current prompts, agents, skills, or runtime contributors intentionally select it;
2. the exact package-qualified path and activation condition are explicit;
3. the content is substantial enough that canonical duplication would create meaningful drift;
4. focused tests prove selection and use rather than mere package inclusion.

References failing this rule are either consolidated into their one owning prompt or deleted. Tests and public mounts are evidence and transport, not consumers.

### Retained shared policy

Keep `pi-workflow/references/review-depth/guidance.md` and its narrow public mount. Preserve its existing four prompt consumers unless a later focused review demonstrates that one no longer needs it. Do not broaden consumption to `/review-resolve` or `/resolve-todo` merely to increase the consumer count; those prompts should read it only if their behavior genuinely depends on the complete shared rubric.

Keep the current path unless implementation discovers a concrete compatibility or clarity benefit from a rename. A cosmetic move to `references/shared/` is not required for this cleanup and would add avoidable path churn.

### Guidance reference disposition

#### Delete after checking the owning prompt already carries the required behavior

These currently unreachable references should not gain new read instructions:

- `references/changelog/guidance.md`
- `references/groom-docs/guidance.md`
- `references/loop/guidance.md`
- `references/review/error-handling.md`
- `references/review/guidance.md`
- `references/review/resolution.md`
- `references/shared/repository-research.md`
- `references/triage/guidance.md`

Before deletion, compare each file with its owning prompt and preserve only a concrete missing safety, evidence, or output requirement. Do not preserve generic wording already supplied by tool metadata or project instructions.

#### Consolidate into the one owning prompt, then delete

- `references/compound/guidance.md`: `/compound` already carries most candidate, provenance, destination, and authorization behavior; add only any missing material rule.
- Plan references:
  - `references/plan/guidance.md`
  - `references/plan/research.md`
  - `references/plan/detail-levels.md`
  - `references/plan/spec-flow.md`
  - `references/plan/formatting.md`
  - `references/plan/issue-integration.md`
- Work references:
  - `references/work/guidance.md`
  - `references/work/implementation.md`
  - `references/work/version-control.md`
  - `references/work/conventional-commits.md`
  - `references/work/validation.md`
  - `references/work/quality-checklist.md`

For `/plan`, preserve concise criteria for bounded research, scoped negative evidence, direct versus delegated research, authoritative external-contract checks, Minimal/Standard/Comprehensive selection, conditional flow analysis, collision-safe plan creation, and separately authorized tracker work.

For `/work`, preserve concise rules for branch selection, unrelated-change protection, atomic local records, imperative change descriptions, focused versus final validation, failure classification, artifact inspection, retry hypotheses, validation-status reporting, and separately unauthorized external actions.

### Output-template disposition

Delete these current `pi-workflow` templates:

- `references/changelog/output-template.md`
- `references/compound/summary-template.md`
- `references/plan/template-minimal.md`
- `references/plan/template-standard.md`
- `references/plan/template-comprehensive.md`
- `references/review/summary-template.md`
- `references/triage/summary-template.md`
- `references/work/change-template.md`

Do not move them into `pi-project-artifacts` or another package. Preserve only concise semantic output requirements in the owning prompts:

- `/plan` requires the content appropriate to its selected Minimal, Standard, or Comprehensive detail level, but does not load an exact Markdown skeleton.
- `/compound` requires symptom, root cause, resolution pattern, verification, applicability, limits/tradeoffs, anti-patterns, and evidence/provenance.
- `/changelog`, `/review`, `/triage`, and `/work` retain concise required result fields for chat output and for generic Markdown when the user explicitly requests a file.

When no project/domain authoring profile exists, generic Markdown satisfying the workflow's semantic contract is normal behavior, not a degraded fallback. Project-specific filename, frontmatter, section-order, schema, validation, and rendering capabilities remain future work in `docs/ideas/2026-07-31-add-target-aware-artifact-authoring-profiles.md`. This cleanup must not introduce that future abstraction.

### `pi-package-references` cleanup

Keep the reader documentation self-contained:

- Change `pi-package-references/README.md` so the exact read example matches the generic owner and `references/review/delivery-policy.md` shown immediately above it, using a neutral example package name rather than `@aefree/pi-workflow`.
- Change `pi-package-references/tests/contracts.test.mjs` to normalize a neutral public path such as `references/review/delivery-policy.md` rather than a `pi-workflow` Compound path.
- Preserve all malformed-path cases and reader contract expectations unchanged.
- Add a concise `## Unreleased` changelog entry only if the package's changelog convention records documentation/fixture decoupling; do not imply a runtime behavior change.

### Compatibility and degraded behavior

- Removing single-consumer reads eliminates their reader-unavailable failure branches. Their controlling prompts must remain complete without claiming package guidance was loaded.
- The retained shared review-depth read keeps its current sanitized failure disclosure and inline bounded fallback.
- Removing the Compound, Plan, and Work public mounts is safe after their prompt reads, templates, tests, and docs are removed; retain only the Review Depth mount.
- Since no sibling runtime consumer was found, no compatibility alias is planned. Run a final exact-path workspace scan immediately before deletion to catch changes made after this plan.

## Relevant Flows

### Primary cleanup flow

1. Reconfirm package status and exact cross-package consumers.
2. Compare every guidance reference and output template with its owning prompt and record the exact semantic behavior retained or discarded.
3. Update canonical prompts once, removing single-consumer reference/template reads and redundant degraded-fallback narration.
4. Delete resolved references and templates, then narrow registration to the shared Review Depth mount.
5. Update deterministic tests, behavioral-eval expectations, public docs, and changelogs.
6. Apply the neutral example/fixture cleanup in `pi-package-references`.
7. Validate each package independently, inspect both tarballs, and run a final workspace negative scan.

### Failure and recovery

- If a reference contains behavior not safely expressible in its prompt without substantial growth, stop and present that file as an explicit retention exception rather than silently dropping behavior.
- If concise prompt semantics cannot preserve necessary output behavior without an exact template, stop and present that file as an explicit exception rather than inventing the deferred artifact-authoring system.
- If a new sibling package consumer appears, stop deletion of that exact path and classify whether the policy is genuinely cross-package or should move to the consuming owner's domain.
- If behavioral evals show loss of Plan or Work behavior, restore the missing controlling instruction in the prompt rather than recreating single-consumer redirection by default.
- Preserve unrelated working-tree changes and do not use reset, stash, or broad formatting to obtain a clean diff.

## Phased Implementation Checklist

### Phase 1 — Build the final per-reference disposition

- [ ] Re-run an exact workspace scan for package-qualified `@aefree/pi-workflow` reference paths, excluding dependencies, generated output, and historical docs from consumer claims.
- [ ] Record every current reference as `retain shared`, `consolidate semantics into prompt`, or `delete redundant/unreachable`.
- [ ] For every consolidation, list the exact prompt section and the unique behavior being preserved.
- [ ] Confirm all eight output templates are represented by concise prompt-level semantic requirements rather than exact Markdown skeletons.
- [ ] Confirm `references/review-depth/guidance.md` remains selected by at least two intentional prompt consumers.
- [ ] Confirm no retained reference has `Consumer: None` or only test/pack mentions.

### Phase 2 — Simplify canonical prompts

- [ ] Update `prompts/compound.md` to remove both Compound reads while preserving verified-candidate, provenance, destination, capture-authority, and semantic output requirements.
- [ ] Update `prompts/plan.md` with a concise complete planning contract, detail-level criteria, and semantic output requirements; remove every Plan reference/template read.
- [ ] Update `prompts/work.md` with concise unique implementation, VCS, failure, validation, and handoff behavior; remove every Work-specific reference/template read.
- [ ] Review `/changelog`, `/groom-docs`, `/loop`, `/review`, `/review-resolve`, and `/triage` against deleted unreachable guidance and add only demonstrated missing behavior.
- [ ] Preserve each prompt's one `workflow_guidance` call, input/authority section, root ownership, mutation boundaries, owning-tool validation, delegation limits, and stop conditions.
- [ ] Keep the shared review-depth read and bounded fallback in its intentional consumers.
- [ ] Inspect prompt size and eliminate duplicated narration introduced by consolidation.

### Phase 3 — Remove references and narrow registration

- [ ] Delete every approved guidance reference and all eight output templates after their prompt changes are complete.
- [ ] Update or remove `references/README.md`; if only one or a small number of shared references remain, prefer a concise inventory rather than retaining the current 30-row structure.
- [ ] Update `src/pi/register.ts` to expose only directories containing retained externally readable references.
- [ ] Keep lifecycle registration/unregistration behavior unchanged.
- [ ] Update `README.md` and `docs/how-guidance-composition-works.md` to describe the final narrow mount surface without promising deleted paths.
- [ ] Add an `## Unreleased` changelog entry describing the user-visible reduction in prompt reference reads and preserved shared review guidance.

### Phase 4 — Reconcile `pi-workflow` tests and evals

- [ ] Replace file-existence and inventory assertions with the final exact retained-reference inventory.
- [ ] Update mount lifecycle assertions to the final public prefixes.
- [ ] Preserve a packed-install read proving the retained shared reference resolves with correct provenance.
- [ ] Remove packed reads whose only purpose was proving deleted Plan, Compound, or Work paths.
- [ ] Add negative assertions that deleted paths are not public and no canonical prompt names them.
- [ ] Update prompt-contract tests to assert preserved behavior directly rather than exact single-consumer reference paths.
- [ ] Update Plan and Work behavioral-eval runners/checks so removed reference reads are not required; preserve tests for complete behavior when optional tools or provider guidance are unavailable.
- [ ] Review any tool-call budgets affected by eliminating multiple reference reads.

### Phase 5 — Decouple `pi-package-references` examples

- [ ] Update `pi-package-references/README.md:73` to use the neutral owner/path demonstrated by its surrounding example.
- [ ] Update `pi-package-references/tests/contracts.test.mjs:5` to use the same neutral normalized-path shape.
- [ ] Preserve malformed path coverage and all reader API/lifecycle behavior.
- [ ] Update `pi-package-references/CHANGELOG.md` under `## Unreleased` if required by its documentation convention.
- [ ] Confirm no other package-reference documentation or fixture uses a soon-to-be-deleted `pi-workflow` path as its canonical example.

### Phase 6 — Validate and package

- [ ] From `pi-workflow/`, run the build and deterministic test suite.
- [ ] Run focused prompt-contract, package-shape, and packed-reference tests during development before the full suite.
- [ ] Run the Plan and Work behavioral evals only when provider credentials/cost authorization are available; otherwise record them as intentionally skipped and rely on deterministic structural checks.
- [ ] Run `npm pack --dry-run` from `pi-workflow/` and verify only retained references are included.
- [ ] From `pi-package-references/`, run its build and deterministic test suite.
- [ ] Run `npm pack --dry-run` from `pi-package-references/` and inspect the included README, tests policy, and public files.
- [ ] Run final exact-path scans for deleted references, stale mount prefixes, stale README examples, and prompt read instructions.
- [ ] Run secret/machine-path scans over both package diffs and packed file lists.
- [ ] Run `git diff --check` independently in both child repositories and inspect the parent plan-only diff.
- [ ] Record passed, failed, blocked, and intentionally skipped validation without treating infrastructure failure as a pass.

## Validation and Test-Development Checklist

### Deterministic behavior

- [ ] Every retained behavioral reference has at least two intentional consumers or an explicitly approved exception.
- [ ] Every retained reference has an exact package-qualified path, public mount, and focused selection/read coverage.
- [ ] Canonical prompts no longer name deleted paths.
- [ ] `/plan`, `/work`, and `/compound` preserve their safety, evidence, mutation, fallback, and semantic output contracts without requiring deleted references or templates.
- [ ] Shared review-depth behavior remains available through `read_package_reference` and degrades through the existing bounded inline fallback.

### Package and integration behavior

- [ ] `pi-workflow` registers only the final approved mount set on session start and unregisters it on matching shutdown.
- [ ] A packed neutral consumer can read the retained shared `pi-workflow` reference and cannot read deleted/private paths.
- [ ] `pi-agents`' own package-qualified review-policy flow remains unaffected.
- [ ] `pi-package-references` examples and normalization fixtures are owner-neutral and do not imply a dependency on `pi-workflow` content.

### Publication hygiene

- [ ] No deleted reference remains in source, tarball inventory, generated output, docs, tests, evals, or package-reference examples.
- [ ] No private paths, credentials, historical session bodies, or retired compatibility payloads are added.
- [ ] Both packages retain their current versions and record only appropriate `Unreleased` entries.

## Acceptance Criteria

- [ ] All eight current output templates are removed from `pi-workflow`, with concise semantic output requirements preserved in their owning prompts.
- [ ] Every `pi-workflow` reference has a recorded final disposition and no unreachable reference remains packaged.
- [ ] Single-consumer guidance is represented directly and concisely in its owning prompt, with no package-reference read used solely for same-prompt redirection.
- [ ] Target-aware project artifact authoring remains deferred to `docs/ideas/2026-07-31-add-target-aware-artifact-authoring-profiles.md` and is not partially implemented by this cleanup.
- [ ] `references/review-depth/guidance.md` remains the canonical shared review-depth policy for its intentional prompt consumers, unless a later approved decision replaces it with an equally explicit shared design.
- [ ] Final public mounts expose only retained references with real behavioral consumers.
- [ ] Prompt, registration, deterministic test, eval, README, changelog, and packed-artifact expectations agree on the final reference surface.
- [ ] No sibling package runtime consumer of a removed `pi-workflow` path exists at implementation time.
- [ ] `pi-package-references` contains no canonical README example or normalization fixture tied to the removed Compound guidance path.
- [ ] `pi-workflow` and `pi-package-references` deterministic suites and dry-run pack inspections pass, with provider-backed evals either passing or explicitly recorded as intentionally skipped.
- [ ] No versions, publication state, pushes, or cross-repository integrations are changed without separate authorization.

## Decisions, Risks, and Stop Conditions

### Decision — remove workflow-owned output templates

The current templates are single-consumer or unused formatting aids, not shared workflow policy. Delete them from `pi-workflow` and preserve only concise semantic requirements in the controlling prompts. Generic Markdown remains the default when no project/domain authoring profile applies.

Do not relocate the templates into `pi-project-artifacts`. Future target-aware project formatting, validation, and rendering is separately captured in `docs/ideas/2026-07-31-add-target-aware-artifact-authoring-profiles.md` and is not a prerequisite for this cleanup.

### Risks and mitigations

- **Behavior loss while deleting short references:** compare each reference against its prompt and assert preserved behavior directly in tests.
- **Prompt growth from mechanical inlining:** move only unique rules, deduplicate adjacent prose, and inspect final prompt line/token growth.
- **Generic output becomes underspecified after template deletion:** preserve and test concise semantic requirements for each workflow while avoiding exact Markdown skeletons.
- **Tests preserving architecture rather than behavior:** replace exact-path assertions with behavioral contracts except where testing the retained shared reference itself.
- **Undetected external consumer added after planning:** repeat the bounded workspace scan immediately before deletion.
- **Cross-repository commit confusion:** keep `pi-workflow`, `pi-package-references`, and the parent plan repository changes separate and report each status/commit independently.

### Stop conditions

Stop and request direction if:

- preserving necessary output behavior appears to require a new artifact-authoring runtime or exact-template abstraction beyond this cleanup;
- a new cross-package consumer of a removal candidate is found;
- consolidation would require a new runtime abstraction or materially expand a prompt beyond this plan;
- a deleted reference contains a safety or authorization rule with no clear owning prompt location;
- unrelated changes make branch ownership, staging, or validation ambiguous;
- packed-install or behavioral evidence contradicts the assumed no-consumer result.

## Evidence Coverage

### Covered

- Complete current `pi-workflow` prompt/reference inventory and line counts.
- Exact prompt references and public mount registration.
- Representative deterministic, lifecycle, packed-reference, prompt-contract, and behavioral-eval structural tests.
- Direct dependency and package-qualified read scan across current workspace packages.
- `pi-package-references` README example and normalization fixture coupling.
- Relevant prior reference-consumer and workflow-composition plans.

### Known gaps and intentionally skipped validation

- Future target-aware artifact authoring remains intentionally unplanned beyond the separate idea; this cleanup covers only generic prompt semantics and current reference removal.
- No provider-backed behavioral eval was run during planning.
- No implementation tests, builds, package dry-runs, or secret scans were run because this plan created documentation only.
- Historical docs were treated as planning context, not current behavioral consumers.
