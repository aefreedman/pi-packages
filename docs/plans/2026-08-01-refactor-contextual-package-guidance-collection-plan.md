---
title: "Retire Workflow Guidance Composition"
status: "done"
packages:
  - "pi-workflow"
  - "pi-unity"
  - "pi-package-references"
  - "pi-configurator"
  - "pi-agents"
  - "pi-package-development"
  - "pi-capability-registry"
tags:
  - "refactor"
---
# Retire Workflow Guidance Composition

## Summary

Remove `workflow_guidance` and the cross-package guidance-contributor architecture without replacing them with contextual collection, instruction injection, context slots, or another package.

The project itself is the authoritative evidence for applicable technology, architecture, conventions, ownership, and constraints. Agents should inspect applicable project instructions and documentation, recognize relevant source and workspace context, load appropriate skills for reusable procedures, use explicit `read_package_reference` calls when a known supporting document is needed, and rely on owning tools for enforceable validation.

`@aefree/pi-package-references` remains useful and unchanged in purpose. It continues to provide safe, bounded, explicitly addressed reads of public references from independently installed packages. This retirement is not a redesign, generalization, or deprecation of that system.

## Decision

Retire all active and public workflow-guidance composition behavior:

- remove the agent-facing `workflow_guidance` tool;
- remove `WorkflowGuidanceContributorV1`, `WorkflowGuidanceServiceV1`, request/result/provenance contracts, registries, runtime helpers, composition logic, and conformance APIs;
- remove guidance-contributor registration from sibling packages;
- remove unconditional guidance-composition calls and guidance ledgers from canonical workflow prompts;
- remove workflow-guidance-specific tests, fixtures, eval assertions, documentation, exports, generated output, dependency metadata, and catalog entries;
- preserve useful guidance only when it has a clear ordinary owner and consumer through project documentation, a skill, tool metadata, or an explicit package-reference read.

Do not replace the retired system with a generic collector. If future behavioral evidence reveals a concrete recurring failure that existing project discovery, skills, explicit references, and tool validation cannot address, design that solution from the evidence rather than preserving this abstraction in another form.

## Rationale

The composition system duplicates reasoning the agent must already perform from the project:

- targets and adjacent source reveal frameworks and artifact types;
- manifests and workspace markers reveal installed technologies;
- `AGENTS.md` and project documentation provide project-specific conventions;
- skills provide reusable processes and best practices;
- explicit package references provide known supporting detail;
- owning tools enforce lifecycle, target, credential, authorization, and safety invariants.

A second provider/matcher system adds registration, filtering, load-order, provenance, truncation, failure, taxonomy, and cross-package dependency complexity without guaranteeing that injected prose is understood or followed. It also obscures why instructions appeared and encourages package-level prose to compete with project-owned guidance.

The package-reference system does not have this problem. An explicit read has a known caller, package, path, and reason. Keep it.

## Goals

- Delete workflow-guidance composition completely from active package surfaces.
- Keep `pi-workflow` focused on canonical prompts and explicitly consumed supporting references.
- Remove `pi-unity`'s optional dependency on `pi-workflow` when no other integration requires it.
- Preserve useful Unity instructions under the correct skills, tool guidance, or explicit references without duplicating them broadly.
- Update every package that imports, registers, invokes, documents, tests, evaluates, catalogs, or configures the retired surface.
- Preserve prompt activation, project-instruction discovery, skill use, explicit package-reference reads, and owning-tool safety.
- Keep independently published child repositories buildable and testable in isolation.

## Non-goals

- Changing the public purpose or addressed-read contract of `pi-package-references`.
- Adding contextual collection to `pi-package-references`.
- Creating another package.
- Adding a replacement guidance tool, context-slot registry, provider matcher, or compatibility alias.
- Reintroducing workflow preflight, readiness routing, VCS arbitration, or provider-ID inputs.
- Centralizing domain guidance in `pi-workflow`.
- Requiring project documentation to duplicate package skills or tool documentation.
- Publishing, pushing, releasing, or bumping package versions.

## Ownership after retirement

Use the simplest ordinary owner for retained information:

| Information | Owner and access path |
|---|---|
| Project-specific architecture, conventions, ownership, validation expectations, and exceptions | Applicable `AGENTS.md` and project documentation discovered from the target/workspace. |
| Reusable domain procedures and best practices | Package-owned skills selected from the task and project context. |
| Known detailed supporting material | Explicit `read_package_reference(packageName, path)` calls from a prompt, skill, or agent with a named reason. |
| Tool invocation rules and safety invariants | Tool descriptions, prompt guidelines, parameter validation, and runtime checks in the owning package. |
| Workflow activation and execution contract | Canonical prompt templates in `pi-workflow`. |

Do not retain prose merely because it used to be injectable. Every retained reference must have a named current consumer. Content with no clear owner or consumer should be deleted rather than moved speculatively.

## Expected package changes

### `pi-workflow` — primary retirement owner

Remove:

- `workflow_guidance` tool registration and TUI rendering;
- workflow-guidance contracts, validation, registries, conformance helpers, runtime service, context helpers, composition and canonicalization code;
- `contracts/v1` or `runtime/v1` exports that exist only for guidance composition;
- prompt instructions to call composition and report contributors/resources/truncation/gaps;
- composition-specific deterministic tests, packed integration tests, fixtures, eval tools/checkers/assertions, docs, README claims, and package-shape expectations;
- direct dependencies used only by the retired surface, after verifying remaining addressed-reference registration and reads.

Retain:

- all canonical prompt templates and intentional activation boundaries;
- prompt instructions to inspect applicable project guidance and relevant source context;
- skills/tool selection through normal Pi behavior rather than a replacement router;
- explicit `read_package_reference` use for references with a known current consumer, including the review-depth reference unless a separate accepted plan changes it;
- package-reference owner registration required for those explicit public mounts.

### `pi-unity` — current contributor migration

Remove:

- `src/unity-workflow-guidance-contributor.ts` and registration lifecycle code;
- workflow-guidance contract imports, optional peer/development dependency, tests, packed-copy harnesses, README claims, and changelog language;
- guidance resource maps or inline strings used only by composition.

Classify the underlying Unity content before deletion, with one disposition already settled:

- delete `references/workflow/plan.md` outright; its single inspection-only sentence does not justify relocation or a replacement reference;
- remove its inventory rows, package assertions, resource mappings, packed-copy expectations, and links;
- keep other procedural material in the applicable Unity skill only when it is unique and not already present;
- keep enforceable lifecycle and test behavior in typed tool guidance/runtime validation;
- keep another public package reference only when an exact prompt/skill/agent consumer is added or already exists;
- delete duplicated or unreachable guidance rather than preserving it for hypothetical use.

Do not weaken exact-copy, lock/process, Pipeline, batchmode, artifact, cancellation, or test-result safety implemented by Unity tools and skills.

### `pi-package-references` — preserve, validate, no redesign

No behavior change is expected.

- keep `read_package_reference`, public owner/mount registration, containment, bounded reads, provenance, and lifecycle behavior;
- run focused compatibility tests only if `pi-workflow` or `pi-unity` registration changes affect integration coverage;
- update docs/tests only if they incorrectly claim workflow-guidance composition is part of package references;
- do not add collection, matching, slots, purposes, or injection.

### Follow-up consumers

Search and update every package that interacts with `pi-workflow` or `pi-package-references`, while distinguishing real retirement work from unrelated exact-reference use.

Known review targets include:

| Package | Review/update requirement |
|---|---|
| `pi-configurator` | Remove retired tool/export/dependency/catalog/profile entries and update generated catalog tests while retaining `read_package_reference`. |
| `pi-agents` | Remove guidance-composition instructions and assertions; retain explicit package-reference policies and ordinary project/skill discovery. |
| `pi-package-development` | Update conventions, smell catalog, examples, tests, and dependency guidance that describe composition; retain exact-reference recommendations. |
| `pi-capability-registry` | Remove only workflow-guidance-specific compatibility fixtures or documentation; no registry behavior change is expected. |
| `pi-plastic`, `pi-codecks`, `pi-subagents` | Verify prior removal remains complete; update stale historical-current docs or tests only when they advertise an active composition dependency. Do not invent replacement integrations. |
| Other packages found by bounded search | Update imports, prompts, agents, skills, docs, evals, manifests, lockfiles, and catalogs only where they reference the active retired surface. |

Completed historical plans remain historical evidence. Add a superseding note when needed for navigation, but do not rewrite completion records to pretend the old architecture never existed.

## Implementation strategy

Use one root/orchestrator session. Only the root calls `subagent_list` or `subagent`. Delegated agents must not delegate, invoke other packaged workflows, edit this parent plan, push, publish, release, bump versions, mutate trackers, or touch external systems. Each child repository has one owner at a time.

At execution start, call `subagent_list(agentScope="both", includeModels=true)` and use the exact available model identifiers. Intended assignments:

- **Terra implementation:** `openai-codex/gpt-5.6-terra`; use `thinking="high"` for `pi-workflow` and `pi-unity`, and `thinking="medium"` for bounded consumer cleanup.
- **Sol review:** `openai-codex/gpt-5.6-sol` with `thinking="high"`; prefer `cg-architecture-specialist` for the single reconciled read-only review.

The root owns baseline capture, lane assignment, cross-package synthesis, review finding dispositions, direct verification, final validation, and this plan's completion ledger.

## Execution waves

### Wave 0 — Baseline and complete consumer inventory

The coordinator:

- [x] Records branch, status, integration baseline, manifest root, and unrelated changes for the parent and every affected child repository.
- [x] Searches source, prompts, skills, agents, docs, evals, tests, manifests, lockfiles, generated output, and configurator catalogs for `workflow_guidance`, `WorkflowGuidance*`, guidance provenance/service/runtime symbols, and `@aefree/pi-workflow` dependencies.
- [x] Separately inventories `read_package_reference` and `pi-package-references` consumers so valid exact-reference behavior is not removed accidentally.
- [x] Produces a repository ownership table and prevents concurrent agents from editing one child repository.
- [x] Confirms package commands will run from each child manifest root.
- [x] Preserves unrelated parent and child worktree changes and stops on overlapping ownership.

### Wave 1 — Parallel primary retirement

Run two repository-isolated Terra lanes in parallel because neither should consume a replacement contract from the other.

#### Lane W — `pi-workflow` (`Terra`, high)

- [x] Add or update negative tests proving no guidance tool, service, contributor, or composition call remains active.
- [x] Remove the agent-facing tool and all composition-only contracts, runtime, exports, registration, rendering, tests, fixtures, docs, and generated output.
- [x] Rewrite every canonical prompt to remove guidance calls and ledgers while preserving target resolution, applicable project-instruction discovery, ordinary skill/tool use, explicit reference reads, authority boundaries, and validation requirements.
- [x] Update behavioral evals to test workflow outcomes without expecting injected provider guidance.
- [x] Remove dependencies used only by composition; retain package-reference dependencies required for explicit public reference ownership/reads.
- [x] Update README, docs, reference inventory, `## Unreleased`, package shape, and packed expectations.
- [x] Run focused and complete package validation plus `npm pack --dry-run`.

#### Lane U — `pi-unity` (`Terra`, high)

- [x] Remove the contributor implementation, registration, imports, tests, packed integration, optional peer/development dependency, docs, and generated/lockfile traces.
- [x] Delete `references/workflow/plan.md` without relocation or replacement, and remove every inventory, mapping, package, test, and documentation reference to it.
- [x] Review every other formerly injected content section against current Unity skills, tool guidance, and explicit references.
- [x] Move only unique, necessary procedural content to the exact existing skill that owns the procedure; avoid broad duplication.
- [x] Keep an exact public reference only with a named current caller and focused coverage.
- [x] Delete redundant, unreachable, workflow-only, or hypothetical guidance.
- [x] Preserve all owning-tool safety and standalone package loading.
- [x] Run focused and complete package validation plus `npm pack --dry-run`.

Each lane returns changed paths, removed public symbols, retained-content dispositions, validation evidence, intentional skips, and cross-package follow-ups. Neither lane edits the other repository or parent plan.

### Wave 2 — Parallel follow-up package cleanup

After the primary handoffs establish the final removed inventory, run repository-isolated Terra tasks in parallel batches:

1. **`pi-configurator` lane:** reconcile tool, package, profile, local-source, generated catalog, and tests; retain package-reference reader entries.
2. **`pi-agents` lane:** remove composition-specific instructions/assertions while preserving explicit references, project discovery, and skill behavior.
3. **`pi-package-development` lane:** update package architecture guidance and tests without discouraging legitimate explicit package references.
4. **`pi-capability-registry` lane, only if needed:** remove workflow-guidance-specific fixtures/docs; do not alter generic registry mechanics.
5. **Additional consumer lanes:** one Terra owner per repository found in Wave 0. No lane may combine edits across independent child repositories.

Use `thinking="medium"` for mechanical or well-bounded migrations and `thinking="high"` only when a repository contains ambiguous ownership decisions. If agent capacity is limited, process lanes in parallel batches.

Every lane must read this plan and package-local instructions, preserve unrelated changes, update `## Unreleased` without changing versions, run package-local tests from its manifest root, inspect packed output when publishable, and return a bounded handoff.

### Wave 3 — Cross-package reconciliation

The root reconciles all handoffs:

- [x] Verify no active package registers or calls `workflow_guidance`.
- [x] Verify no public `WorkflowGuidance*` contract/runtime/conformance export remains.
- [x] Verify no sibling package depends on `pi-workflow` solely for composition.
- [x] Verify `read_package_reference` and public exact-reference mounts still work.
- [x] Verify `pi-workflow` starts and its canonical prompts remain functional without Unity or any guidance provider installed.
- [x] Verify `pi-unity` starts and its owning tools/skills remain functional without `pi-workflow` installed.
- [x] Verify normal and reverse extension registration order no longer depends on a guidance service.
- [x] Verify configurator and package inventories attribute exact reference reading to `pi-package-references` and contain no retired guidance tool.
- [x] Run bounded negative scans for retired source symbols, tool names, prompt calls, schemas, dependencies, docs, eval assertions, and generated artifacts.
- [x] Record every formerly injected reference/content disposition: retained with exact owner/consumer, already duplicated elsewhere, or deleted.

Return ambiguous repository-specific corrections to one Terra owner rather than making overlapping ad hoc edits.

### Wave 4 — Single Sol review

After implementation and package-local validation pass, delegate one read-only review to `cg-architecture-specialist` using `openai-codex/gpt-5.6-sol` with `thinking="high"`.

Review the exact changed surfaces for:

- incomplete retirement or a renamed replacement collector/injection system;
- stale cross-package dependencies, exports, registrations, catalogs, prompts, docs, evals, tests, lockfiles, or packed files;
- accidental damage to explicit `pi-package-references` behavior;
- loss of useful unique Unity instructions without a justified disposition;
- duplicated procedural guidance that should remain skill-owned;
- weakened owning-tool validation or workflow authority boundaries;
- standalone/load-order lifecycle regressions;
- unnecessary compatibility code for unreleased/internal consumers.

The reviewer returns severity, exact evidence, and `must-fix-now`, `follow-up`, `rejected`, or `blocked` recommendations. The root records an explicit disposition for every finding.

Use Terra for one bounded remediation wave. Parallelize remediation only across repository-isolated findings. The root directly inspects the diffs and reruns focused checks. Do not request a second broad review without a new user checkpoint.

### Wave 5 — Final validation and handoff

- [x] Run every changed package's complete deterministic build/test command from its manifest root.
- [x] Run focused packed-install and extension-load smoke tests for `pi-workflow`, `pi-unity`, and `pi-package-references` in relevant independent combinations.
- [x] Run `npm pack --dry-run` and inspect included files for every changed publishable package.
- [x] Run sensitive-information scans over changed source, prompts, skills, references, agents, tests, fixtures, docs, manifests, lockfiles, and packed inventories.
- [x] Run `git diff --check` in every changed repository and the parent workspace.
- [x] Run provider-backed behavioral evals only if separately authorized; otherwise record them as intentionally skipped.
- [x] Record changed repositories, branches/commits if any, tests, packed inspections, Sol findings/dispositions, Terra remediation, retained/deleted guidance disposition, and unauthorized external actions not performed.

## Validation scenarios

1. **No tool surface:** a fresh `pi-workflow` extension load does not register `workflow_guidance`.
2. **No hidden composition:** canonical prompt expansion contains no guidance call, contributor ledger, or provider-gap requirement.
3. **Workflow behavior retained:** focused `/plan`, `/work`, and `/review` fixtures still resolve targets, inspect project guidance, use appropriate skills/tools, and report validation honestly.
4. **Ordinary prose remains ordinary:** discussing guidance or describing work does not activate a canonical workflow.
5. **Exact references retained:** `read_package_reference` still reads the review-depth reference and other named public references with containment, bounds, and provenance.
6. **Unity independence:** `pi-unity` loads without `pi-workflow`; its exact-copy, lifecycle, Pipeline, batchmode, and artifact behaviors remain covered.
7. **Content disposition:** `references/workflow/plan.md` is deleted outright; each other former Unity guidance resource has a recorded retained/deleted disposition backed by current skill/tool/reference evidence.
8. **No replacement architecture:** searches find no contextual collector, context-slot registry, generic injection matcher, or compatibility alias introduced by this work.
9. **Catalog correctness:** configurator and package inventories contain the exact reference reader but no retired guidance tool/service/contracts.
10. **Standalone packages:** packages formerly interacting with composition retain their normal independently owned tools, skills, and prompts.

## Acceptance criteria

- [x] `workflow_guidance` is absent from the active agent-facing tool surface.
- [x] Workflow-guidance contributor, service, runtime, registry, conformance, request/result, and provenance APIs are removed from `pi-workflow`.
- [x] Canonical prompts do not request automatic guidance collection or maintain guidance ledgers.
- [x] No replacement contextual collection, instruction injection, context-slot, or matcher system is added anywhere.
- [x] `pi-package-references` retains its existing addressed-read behavior and is not broadened as part of retirement.
- [x] `pi-unity/references/workflow/plan.md` and all references to it are removed without relocation or replacement.
- [x] Every other formerly injected Unity instruction has an explicit owner/consumer disposition; no content is retained solely for hypothetical use.
- [x] `pi-unity` no longer depends on `pi-workflow` for composition and remains independently loadable.
- [x] All known interacting packages are migrated or recorded as checked/no-change with evidence.
- [x] Project instructions, skills, explicit package references, prompt activation, and owning-tool safety remain intact.
- [x] Normal and reverse package load tests reveal no retired service lifecycle dependency.
- [x] Package-local tests, packed inspections, sensitive-content scans, and diff checks pass.
- [x] One Sol review is completed with explicit dispositions; accepted findings receive bounded Terra remediation and direct verification.
- [x] No new package, version bump, push, publication, release, or external mutation occurs without separate authorization.

## Completion ledger

The root coordinator updates this section during implementation. Delegated agents must not edit it.

- [x] Wave 0 baselines and complete consumer/reference inventory recorded.
- [x] Wave 1 `pi-workflow` retirement complete.
- [x] Wave 1 `pi-unity` retirement and content dispositions complete.
- [x] Wave 2 configurator cleanup complete.
- [x] Wave 2 remaining consumer cleanup complete or recorded no-change.
- [x] Wave 3 cross-package reconciliation complete.
- [x] Wave 4 Sol review complete with findings recorded.
- [x] Accepted findings remediated by Terra and directly verified.
- [x] Wave 5 final validation and handoff complete.

## Execution record

### Baseline and ownership

- Parent `pi-packages` started on `main` with unrelated modified/untracked workspace documents and settings; those paths remain outside implementation ownership except for this coordinating plan.
- `pi-workflow`, `pi-unity`, `pi-configurator`, `pi-agents`, and `pi-package-development` started clean and were assigned to one repository-isolated Terra owner at a time.
- `pi-package-references` started clean on `main`, ahead of its remote by two commits, and remains a validation-only package for this retirement.
- `pi-capability-registry`, `pi-plastic`, `pi-codecks`, and `pi-subagents` had no active retired surface requiring source changes. `pi-configurator` held stale dependency edges for Codecks, Plastic, subagents, and Unity and owns their catalog cleanup.
- A bounded workspace scan also found one historical wording assertion in `pi-compound-game-dev`; it does not import, invoke, register, catalog, or advertise the retired surface and requires no change.

### Wave 1 dispositions

- `pi-workflow`: removed the tool, contracts, runtime, registries, rendering, exports, composition documentation/tests/eval checks, generated artifacts, and composition-only dependencies. Canonical prompts now inspect project instructions and retain explicit review-depth reads. Terra reported `npm test` passing 14/14, `npm pack --dry-run` passing with 46 files, and `git diff --check` passing; provider-backed evals were intentionally skipped pending separate authorization.
- `pi-unity`: removed contributor registration/contracts/tests/dependency metadata and deleted all workflow-only root references. `references/workflow/plan.md` was deleted without relocation. `references/unity-repo-research.md` and inline review prose were deleted because no named current caller exists and their safety/procedure content is already owned by Unity tools and skills. Terra reported full `npm test`, `npm pack --dry-run --json`, retirement scans, and `git diff --check` passing; the provider-backed guidance-skill eval was intentionally skipped.

### Wave 2 dispositions

- `pi-configurator`: removed stale `pi-workflow` dependency edges from Codecks, Plastic, subagents, and Unity catalog entries while preserving direct workflow profiles and package-reference reader inventory. Sol remediation also removed the stale workflow preflight tool/command, capability-registry dependency, and compatibility-service description from the direct workflow catalog. `cargo test` passed 95 tests. Repository-wide `cargo fmt --check` remains blocked by pre-existing CRLF/newline and unrelated formatting differences; no formatting mutation was made.
- `pi-agents`: replaced provider-guidance composition instructions with applicable project-instruction, source, skill, and owning-tool discovery; removed the stale runtime-global assertion and provider-guidance fallback eval while preserving explicit package-reference behavior. Sol remediation deleted the unconsumed public `references/review/agent-prompts.md` and added packed-reference negative coverage. Final `npm test` passed 7/7 and packed/diff checks passed.
- `pi-package-development`: replaced generic composition recommendations with explicit addressed-reference and package-contract guidance. `npm test` passed 14/14 and `npm run pack:check` passed.
- `pi-package-references` remains intentionally unchanged; `pi-capability-registry`, `pi-plastic`, `pi-codecks`, and `pi-subagents` are evidence-backed no-change repositories for active retirement behavior.

### Wave 3 reconciliation

- Bounded active-surface scans found retired names only in `pi-workflow` negative assertions and one `pi-compound-game-dev` historical changelog assertion; no active caller, registration, export, catalog entry, dependency, or documentation claim remains.
- No replacement contextual collector, instruction-injection matcher, context-slot system, or compatibility alias was introduced.
- No package manifest or lockfile outside `pi-workflow` retains an `@aefree/pi-workflow` dependency; `pi-workflow` remains independently installable as the direct prompt package.
- `pi-package-references` remained byte-unmodified. Its full `npm test` passed 11/11, including packed arbitrary-install-path composition, and `npm run pack:check` passed with the 30-file addressed-reader archive.
- Changed-repository diff checks passed. Normal and reverse optional-integration lifecycle no longer includes a workflow-guidance service; `pi-workflow` tests retain addressed-reference lifecycle coverage, and `pi-unity` tests retain standalone and optional-integration coverage.

### Wave 4 Sol review and dispositions

A single `cg-architecture-specialist` review ran read-only with `openai-codex/gpt-5.6-sol` at high reasoning. It found the primary retirement and package-reference boundary structurally sound and reported three bounded remnants:

1. **Accepted — must fix now (P2):** `pi-configurator` still catalogs obsolete `pi-workflow` preflight/compatibility resources and a capability-registry dependency. Reconcile the workflow inventory, tests, changelog, and this execution record with the actual prompt/reference-only package.
2. **Accepted — must fix now (P2):** public `pi-agents/references/review/agent-prompts.md` still requests domain-provider guidance before delegation. Replace it with ordinary project/source/skill/tool discovery or delete it if no current consumer exists, and cover the packed public reference.
3. **Accepted and promoted into the bounded remediation (P3):** `/work` metadata still says “provider composition.” Rewrite it and extend the negative prompt assertion; leaving misleading retired terminology is unnecessary within this active repository lane.

Rejected reviewer concerns were accidental removal of `read_package_reference`, a remaining Unity workflow dependency, broad loss of Unity safety guidance, and treating negative assertions/historical changelog text as active remnants. The root accepts those rejections based on current source and test evidence. Reviewer limitations around direct diff/test execution were resolved by root-owned diff inspection and package validation.

### Terra remediation and direct verification

- `pi-configurator` now matches the actual `pi-workflow` extension and manifest: one extension, eleven prompts, no tool/command, and only the package-reference dependency. Focused diff inspection and `cargo test` passed.
- `pi-agents` deleted the unconsumed routing reference rather than retaining hypothetical injection prose. The packed archive now contains only `conditional-agents.md` and `delivery-policy.md` under review references, and a new test rejects retired provider-guidance/injected-clause terminology.
- `pi-workflow` replaced the final `/work` “provider composition” metadata and broadened canonical prompt negative coverage. `npm test`, packed inspection, active scans, and diff checks passed.

### Final validation

- Root-owned final runs passed: `pi-workflow` 14 tests and 46-file dry-run archive; `pi-unity` full 15-script test chain and 28-file dry-run archive; `pi-agents` 7 tests and 25-file dry-run archive; `pi-package-development` 14 tests and 19-file pack check; `pi-configurator` 95 tests; unchanged `pi-package-references` 11 tests and 30-file pack check.
- Final scans found retired terms only in explicit negative assertions and one historical `pi-compound-game-dev` changelog assertion. No replacement collection/injection system or manifest dependency remains.
- Added-line sensitive-content scans found no credentials, keys, tokens, private keys, or machine-specific paths; the only textual match was an instruction to keep outputs free of secrets.
- `git diff --check` passed in all changed child repositories. The parent-wide check remains affected by pre-existing trailing whitespace in unrelated `docs/ideas/2026-07-27-notes.md`; the coordinating plan itself passes Markdown unwrap and diff checks.
- Provider-backed behavioral evals were intentionally skipped because no separate authorization was supplied. No branches, commits, pushes, releases, publications, version bumps, tracker writes, or other external mutations were performed during implementation.
