---
title: "Game Dev Modular Package Decomposition"
status: "done"
packages:
  - "pi-capability-registry"
  - "pi-game-dev"
  - "pi-project-artifacts"
  - "pi-repo-search"
  - "pi-workflow"
  - "pi-unity"
tags:
  - "refactor"
---
# Game Dev Modular Package Decomposition

## Executive Summary

Split the current `@aefree/pi-compound-game-dev` implementation into independently useful Pi packages with explicit composition contracts, package-owned deterministic tests, and package-owned behavioral evaluations. The target is not merely a better internal folder structure or one reusable foundation beneath an otherwise unchanged package. The target is a physical multi-package architecture in which generic search, artifact management, workflow orchestration, and domain integrations can evolve and be validated independently.

The surviving game-development profile should be renamed to `@aefree/pi-game-dev`. Generic workflow orchestration should move to `@aefree/pi-workflow`. Unity, Plastic, Codecks, and similar integrations should contribute capabilities instead of requiring the game-development package to own repeated `if Unity`, `if Plastic`, or `if Codecks` guidance.

## Problem Statement

`pi-compound-game-dev` now combines several concerns with different reuse boundaries and validation needs:

- generic bounded repository search;
- project-local Markdown artifact indexing and search;
- file-based todo storage conventions;
- general planning, work, review, triage, and loop orchestration;
- Unity-specific solution capture, asset, testing, and documentation guidance;
- Git and Plastic workflow guidance;
- tracker and changelog integrations;
- generic and game-development-specific subagents;
- package-relative reference loading and package-agent registration.

This creates three maintenance problems:

1. **Feature ownership is unclear.** Generic capabilities are branded and released as part of Compound Game Dev, while domain-specific conditions are embedded across prompts, references, tools, and agents.
2. **Composition is mostly instruction-level branching.** The package repeatedly selects Git versus Plastic and Unity versus non-Unity instead of consuming explicit provider capabilities.
3. **Tests are coupled to the package's current text and shape.** The large package-validation suite contains many source-string assertions. These are useful drift alarms but frequently prove that wording exists rather than that a capability behaves correctly.

The package has grown from approximately 9,425 tracked Markdown/TypeScript/shell/JSON lines at `v0.1.0` to approximately 12,561 at `v0.6.4`. The concern is not line count by itself; it is that independently testable capabilities are being released and validated as one unit.

## Scope and Compatibility Stance

This is a **migration/conversion** to independently publishable packages with one canonical implementation for each capability. This plan ends with local package decomposition, validation, and release-ready artifacts; publication and consumer cutover are separately authorized follow-up work. Compatibility facades preserve current `cg_*` tool names and `/cg-*` commands without retaining duplicate canonical implementations.

The plan covers:

- package boundaries and dependency direction;
- provider and profile contracts;
- lazy reference discovery and reading across split packages where co-location is insufficient;
- deterministic tests, conformance suites, integration tests, and behavioral evals;
- migration order and compatibility gates.

Keep decomposition work under `## Unreleased` without implementation-time version bumps. The post-implementation publication follow-up will choose one coordinated SemVer target per package for the complete release set; it separately owns publication and remote-push authorization. Compatibility surfaces are preserved under this plan and may be deleted only by the later measured follow-up.

## Unity Solution-Capture Skill

The `unity-docs` capability in this decomposition means `pi-compound-game-dev/skills/unity-docs`, not the separately published `@aefree/pi-unity-docs` retrieval package.

This skill captures solved Unity problems into project-owned solution Markdown under `${DOCS_ROOT}/solutions/`. It is an artifact-authoring workflow and should move to `pi-unity` with a clearer name such as `capturing-unity-solutions`. Its schema and artifact fields should be contributed to `pi-project-artifacts` through a Unity solution profile rather than hardcoded in the generic artifact search core.

The possible generalization of `@aefree/pi-unity-docs` into a provider over a generic documentation-retrieval engine is tracked in a separate plan and is not required for this decomposition.

## Proposed Package Architecture

### 0. `@aefree/pi-capability-registry`

Own only the code-level mechanics shared by versioned capability registries:

- session scoping through a global `WeakMap` keyed by `ctx.sessionManager`;
- structural registration records and runtime validation hooks;
- registration tokens, stale-token protection, and idempotent cleanup;
- immutable snapshots, owner conflicts, and version catalogs;
- reusable conformance-test helpers.

This is a code-only npm library, not a Pi resource package. It has no `pi` manifest, extensions, skills, prompts, themes, commands, or dependency on Pi runtime APIs. Domain provider kinds, schemas, detection, and selection remain owned by side-effect-free contract subpaths in the canonical capability packages.

### Deferred Infrastructure: Package Reference Catalog

References remain in the package that owns the related prompt, skill, agent, or capability. First co-locate prompts with same-domain references, use skill-relative assets, and replace behavioral text sharing with typed contracts. Do not create a dedicated package merely to restrict what an agent can read: ordinary `read` and `bash` remain available, so containment is correctness rather than a security boundary.

After ownership moves are mapped, inventory the remaining lazy or cross-package reads. Create a small `@aefree/pi-package-references` catalog/reader only if multiple independently useful packages still need deterministic reference discovery without `pi-game-dev`. Such a package would own catalog mechanics and one reader, never the reference content. Otherwise keep the minimal locator with its actual consumer. The earlier resource prototype remains design evidence for bounded deterministic reads, not an approved package boundary.

### 1. `@aefree/pi-repo-search`

Own generic bounded repository search:

- shell-free ripgrep execution;
- workspace and root containment;
- query/root attribution;
- explicit completion and negative-evidence statuses;
- result caps, snippet bounds, timeouts, and truncation;
- structured and text report contracts;
- repository-search policy registration.

The generic package must not directly know about Unity generated directories or Plastic ignore files.

Domain adapters:

- `pi-unity` contributes Unity generated/cache/output exclusions;
- `pi-plastic` contributes `ignore.conf` and `cloaked.conf` discovery;
- future packages may contribute Unreal, Godot, Perforce, or other policies without changing the search core.

Retain `cg_search_repo` temporarily as a thin compatibility facade over the canonical generic tool.

### 2. `@aefree/pi-project-artifacts`

Own project-local Markdown artifact infrastructure:

- workspace and artifact-root resolution contracts;
- Markdown frontmatter parsing;
- artifact indexing, root identity, freshness, and locking;
- deterministic structured filtering and search;
- artifact profile registration;
- package-owned schemas and validators;
- file-todo lifecycle operations.

The generic core should not hardcode Unity solution fields such as `failure_mode` or legacy `problem_type`. Those fields should be contributed by a Unity solution profile.

The existing `file-todos` skill should become a thin workflow over deterministic tools for:

- validating todo filenames and frontmatter;
- allocating IDs safely;
- creating a todo from a typed input;
- transitioning status atomically;
- reconciling filename/frontmatter disagreement;
- listing and validating todos.

This removes the current non-atomic model-directed rename-plus-edit lifecycle.

### 3. `@aefree/pi-workflow`

Own engine- and VCS-neutral workflow orchestration:

- plan, work, review, triage, changelog, and loop primitives;
- workflow phase and continuation contracts;
- capability selection and composition;
- provider-neutral evidence and authorization requirements;
- shared prompt/output contracts.

The package should request capabilities from providers rather than embedding all provider guidance. It should select exactly one active VCS provider and zero or more orthogonal engine, tracker, validation, and artifact providers. Existing documentation-retrieval tools may remain optional external capabilities without being redesigned by this decomposition.

Example narrow contract:

```ts
interface WorkflowProvider {
  id: string;
  kind: "vcs" | "engine" | "tracker" | "validation" | "artifact";
  detect(context: ProjectContext): Promise<DetectionResult>;
  resources: PackageResourceRef[];
}
```

This should remain a small versioned contract, not a universal plugin framework. For exclusive workspace providers such as VCS, detectors answer applicability and nearest canonical workspace root—not command readiness. Implicit selection runs all compatible detectors under a bounded deadline, blocks on any indeterminate detector, selects the deepest enclosing root, and treats equal best roots as ambiguity. Invocation override takes precedence over project override, but the named provider must positively match and there is no silent fallback. Registration order, completion order, priority, confidence, package name, and provider ID must never break a tie. See `docs/research/2026-07-25-pi-provider-arbitration-spike.md`.

### 4. `@aefree/pi-game-dev`

Replace the current `@aefree/pi-compound-game-dev` package as the thin game-development profile and compatibility package:

- `/cg-*` entry points;
- game-development planning and review policy;
- playtest, authored-content, visual-evidence, and player-path concepts;
- game-specific research agents;
- temporary aliases for migrated `cg_*` tools;
- documented explicit co-installation with the canonical packages.

It should no longer own canonical implementations of:

- repository search;
- artifact indexing;
- file-todo storage mechanics;
- generic review agents;
- Unity solution-capture implementation;
- Plastic operations;
- Codecks retrieval or mutation.

### 5. Provider Packages

Ordinary Git remains baseline agent behavior through standard Git knowledge and `bash`; do not create `pi-git`. Where routing must compare nested roots, `pi-workflow` may use a small pure Git-root detector, including `.git` files/worktrees, without wrapping Git commands or restoring custom worktree management.

Use existing packages as capability owners where their scope already matches:

- `pi-unity`: Unity workflow detection, Unity repository exclusions, Unity solution-artifact profile, and Unity-specific validation guidance;
- `pi-plastic`: Plastic VCS behavior, ignore policy, and history provider;
- `pi-codecks`: Codecks tracker and changelog-source behavior;
- `pi-agents`: optional provider-neutral supplementary review, research, lint, and workflow agents;
- `pi-skill-evals`: scaffolding and review of package-owned behavioral evals.

## Composition Research Decision

The Pi composition spike is complete. See `docs/research/2026-07-25-pi-package-composition-spike.md`.

Adopt these architecture decisions:

- install `pi-workflow`, `pi-game-dev`, `pi-repo-search`, `pi-project-artifacts`, and specialized provider packages independently, with code-only `pi-capability-registry` supplied transitively; ordinary Git remains baseline behavior and `pi-plastic` supplies specialized Plastic capabilities;
- keep `pi-game-dev` profile-only rather than bundling or re-exporting child Pi resources;
- use narrow versioned registry roots on `globalThis[Symbol.for(...)]`, scoped by a `WeakMap` keyed by the current `ctx.sessionManager` object, as the authoritative provider mechanism;
- use `pi.events` only to announce successful registry changes;
- use direct npm imports only for code-only contracts and pure libraries that do not register Pi resources;
- resolve provider snapshots at tool or workflow execution time;
- validate packed tarballs in a neutral consumer using both package load orders and missing-provider cases;
- defer any one-install convenience distribution to a separately named suite package.

This follows Pi's separate-module-root model and avoids aggregate/direct-child resource collisions, first-registration-wins tool behavior, numbered duplicate commands, and shadowed skills.

## Reference Composition

During extraction, the former `cg_read_reference` provided comparison evidence about intended supporting-text discovery; it is not a current compatibility route. Per [ADR 0007](../decisions/0007-retire-compound-game-dev-migration-scaffolding.md), do not restore its map, payload, or provider. The enduring guidance is to:

1. move each prompt, skill, agent, and same-domain reference together;
2. use skill-relative assets where Pi already supplies a stable skill location;
3. replace behavioral policy sharing with typed contracts where possible;
4. use the current package-qualified reader only where a live consumer requires it;
5. inventory the lazy or cross-package reads that remain after co-location.

Only if multiple independent packages still need shared discovery should the implementation extract `pi-package-references`: a catalog of stable reference IDs, descriptions, owning package/version, and paths plus one bounded reader. Catalog entries guide agents toward relevant text and avoid broad grep; they are not an access-control boundary. Normal filesystem tools remain available for implementation research.

Any retained locator must be installation-location independent, return package-relative provenance, bound output, diagnose missing/ambiguous references, and pass packed-tarball tests. The package boundary stays deferred until the Phase 0 inventory demonstrates it.

## Technical Approach

### Composition Registries

Use separate versioned symbols for repository search policies, artifact profiles/validators, and specialized workflow providers. Add a reference-catalog registry only if Phase 0 demonstrates the deferred shared reader is necessary. Each global root stores session-local state in a `WeakMap` keyed by the current `ctx.sessionManager` object. Avoid one untyped service locator, an unscoped process-global list, and event-bus scoping that can leak when SDK loaders deliberately share a bus.

A code-only `@aefree/pi-capability-registry` package owns generic registry mechanics and conformance helpers. Canonical capability packages own side-effect-free contract subpaths such as `@aefree/pi-repo-search/contracts`; provider packages depend inward on those contracts. Importing a contract must not register Pi resources.

Each registry must:

- accept plain structural records rather than relying on shared constructor identity;
- validate contract version and provider shape;
- require the current session-manager scope object for registration and snapshots;
- record owner package name, version, root, and registration source;
- return a registration token containing session scope, owner key, and nonce identity;
- replace same-owner registrations atomically;
- reject or diagnose cross-owner provider-ID conflicts;
- unregister only when the token still matches;
- remove stale registrations and direct event-bus listeners during session shutdown/reload;
- isolate separate loaders/project runtimes in one process;
- expose immutable snapshots;
- emit an optional Pi event only after a successful mutation, include the session scope, and require listeners to filter other scopes.

Consumers must resolve a fresh snapshot at tool or workflow execution time because reverse-order consumers cannot assume providers are visible during `session_start`. Provider callbacks receive fresh execution context and must not capture Pi or session-bound objects. Provider registration and behavior must remain correct in either extension load order.

### Pure Core and Thin Pi Adapters

Each tool package should separate:

```text
src/
  core/          pure domain behavior
  providers/     capability adapters
  format/        user/agent output contracts
  pi/            TypeBox schemas and registerTool adapters
extensions/
  index.ts       thin Pi discovery entry point
```

Core modules must not import Pi or TUI APIs. Pi adapters should be small enough to test with a fake `ExtensionAPI`.

### Pre-Implementation Research Gates

Complete these bounded spikes before extracting canonical implementations:

1. **Contract ownership and dependency graph — completed:** generic mechanics belong to code-only `@aefree/pi-capability-registry`; canonical packages own side-effect-free contract subpaths; providers depend inward on contracts. See `docs/research/2026-07-25-pi-registry-ownership-lifecycle-spike.md`.
2. **Pi lifecycle experiment — completed:** session scope is the current `ctx.sessionManager` object; providers register on `session_start`, unregister on `session_shutdown`, and consumers resolve at execution time. Reload, stale-token, successful-notification, listener-cleanup, physical-copy, and shared-event-bus cross-project assertions pass in `docs/research/prototypes/pi-registry-lifecycle-spike.mjs`.
3. **Provider arbitration — completed and clarified:** registry lifetime is session-scoped, but VCS selection is operation-scoped from each explicit target path. Canonical nearest-root arbitration handles a Git coordination root with nested Plastic workspaces; readiness remains separate from applicability. A higher-level workflow may coordinate several roots, while one atomic VCS action may not cross roots/providers. See `docs/research/2026-07-25-pi-provider-arbitration-spike.md` and `docs/research/prototypes/pi-provider-arbitration-spike.mjs`.
4. **Reference-read inventory — completed with package boundary deferred:** prompts move with same-domain references, skills prefer relative assets, and behavioral policy becomes typed contracts. The earlier `pi-package-resources` prototype is retained as option research, but a shared catalog/reader package is created only if the post-co-location inventory proves multiple independent consumers remain. See `docs/research/2026-07-25-pi-package-resource-ownership-spike.md` and `docs/research/prototypes/pi-package-resource-spike.mjs`.
5. **Cutover and compatibility DAG — completed and revised:** release in dependency waves; use an exact coordinated manifest; never overlap old/new alias owners; preserve skill names during compatibility; use ordinary Git plus specialized `pi-plastic`; roll back package sets atomically. See `docs/decisions/0002-explicit-game-dev-package-composition.md` and `docs/decisions/0005-recoverable-package-and-state-cutover.md`.
6. **Persisted-state inventory — completed and scope-revised:** Markdown remains authoritative and untouched by package decomposition; rebuild disposable caches under `.pi-project-artifacts`; consuming projects own any todo conversion. `pi-unity` owns explicit v1/v2 semantics and an updated Unity-doc migrator, but validation/application against actual project documents is an intentionally deferred follow-up. See `docs/decisions/0005-recoverable-package-and-state-cutover.md` and `docs/guides/2026-07-26-pi-game-dev-unity-solution-doc-update-guide.md`.

Each spike must produce an ADR or migration table plus a focused packed-install or fixture test. Intermediate extraction phases are not releasable unless their supported-install row and rollback path are documented.

### Compatibility Facades

A compatibility facade may:

- retain a current tool or command name;
- map old parameters to the canonical contract;
- delegate to one canonical implementation;
- emit migration metadata or documentation.

It must not fork implementation logic. Each canonical package registers a narrow runtime service record; canonical tools and facades invoke the same pure core through that service. `pi-game-dev` imports only side-effect-free contracts, resolves fresh session-scoped services at execution time, and never imports extension entrypoints or dispatches another Pi tool by name. Compatibility has an explicit removal criterion and is tested against canonical results.

## Accelerated Execution Strategy

Execute the decomposition contract-first, then parallelize by exclusive repository ownership. The numbered phases remain the requirements/checklists; they are not a mandate to serialize work that has no unresolved dependency.

### Wave 0: Sequential Foundation

Complete the smallest shared critical path before package extraction lanes begin:

1. scaffold the local child package repositories and keep each as an independent Git repository;
2. implement `pi-capability-registry` from the validated lifecycle prototype;
3. define and freeze v1 repository-policy, artifact-profile, workflow-provider, runtime-service, and compatibility-provenance contracts;
4. implement reusable provider conformance helpers;
5. implement one neutral packed-tarball install harness;
6. generate compatibility assertions from the Phase 0 machine-readable mapping rather than duplicating its 86 path rows manually.

Foundation review freezes contract shapes for the extraction wave. Later incompatible contract changes are stop conditions; ordinary implementation fixes are not.

### Wave 1: Three Parallel Extraction Lanes

Run at most three implementation lanes. One lane owns each repository for the duration of the wave; do not let parallel workers edit the same child repository. Use ordinary Git worktrees only if an exceptional same-repository split becomes necessary.

#### Lane A: Repository Search

Repository ownership: `pi-repo-search` and repository-search portions of `pi-plastic`.

- move the existing peer-free repository-search core and characterization tests;
- implement generic policy contracts and the pure Git-root detector needed for operation routing;
- implement Plastic ignore/workspace policy through `pi-plastic`;
- test Unity policy through the frozen contract and a fake provider while Lane B owns the real `pi-unity` implementation;
- supply the runtime service and compatibility-mapping fixtures consumed by Lane C's `cg_search_repo` facade.

#### Lane B: Project Artifacts and Unity

Repository ownership: `pi-project-artifacts` and all `pi-unity` changes required by this plan.

- move the artifact-search core and Phase 0 fixture suite;
- implement canonical artifact indexing and file-todo lifecycle tools without todo migration;
- implement Unity search/artifact profiles, including the Unity exclusion policy consumed by Lane A's contract;
- update the Unity docs migrator and validate it with synthetic collision/recovery fixtures only;
- supply the runtime service and compatibility-mapping fixtures consumed by Lane C's `cg_search_artifacts` facade.

#### Lane C: Workflows, Agents, and Profile

Repository ownership: `pi-workflow`, `pi-agents`, and `pi-game-dev`.

- move provider-neutral workflow prompts/guidance and generic agents;
- retain game-specific entry points and agents in `pi-game-dev`;
- implement the exact legacy reference map and compatibility facades;
- use frozen contracts plus fake services/providers until Lanes A and B are ready;
- do not import sibling extension entrypoints or create temporary duplicate implementations.

Each lane runs focused tests during its inner loop, its complete package tests before handoff, `npm pack --dry-run`, and one bounded architecture/security review. Run npm commands inside the owning child repository—the parent coordination root has no `package.json`. Mechanical moves and inventories may use lower-cost delegated workers; contract-sensitive implementation and final review use the appropriate specialist.

### Wave 2: Integrated Package Set

After all lanes pass independently:

1. replace fake services/providers with packed outputs from the owning lanes;
2. run provider-before-consumer and consumer-before-provider load orders;
3. run missing, duplicate, incompatible, timeout, detector-error, and nested Git/Plastic fixtures;
4. compare canonical and compatibility-facade parameters/results/provenance;
5. co-install packed tarballs in neutral consumers with no sibling repository paths;
6. run the pairwise behavioral-eval matrix, adding full combinations only for observed interaction failures.

Do not run the complete packed matrix after every file edit. Run focused tests per edit, full package tests at lane handoff, and the expensive matrix at integration checkpoints.

### Wave 3: Consolidation

- thin `pi-game-dev` to profile resources and compatibility facades;
- verify no copied canonical implementation remains;
- update `## Unreleased` changelogs and package-facing documentation;
- rerun all package tests, packed-install matrices, secret scans, and `npm pack --dry-run` reviews;
- produce the post-implementation publication/cutover/actual-project-Unity-migration/compatibility follow-up plan from the completed artifacts.

### Execution Stop Conditions

Continue without intermediate approval unless one of these occurs:

- a frozen public contract requires an incompatible change;
- preserving the characterized surface requires an unapproved behavioral break;
- a test reveals possible authoritative project-file mutation or unrecoverable data loss;
- the reference-delivery eval shows multiple independent consumers need shared mechanics, triggering the conditional `pi-package-references` decision;
- work would require publication, remote push, consumer cutover, actual-project Unity migration, or compatibility removal authorization.

Planned test failures, implementation defects, and package-local refactoring are normal execution work rather than review gates. Formal checkpoints are foundation contract freeze, integrated package-set review, and final release-ready evidence review.

## Implementation Phases

### Phase 0: Characterization and Decision Records

- [x] Pin the exact legacy package version/revision/install manifest used as the characterization baseline. The package has no lockfile/local install, so Phase 0 records the exact source identity plus the observed Pi/runtime tuple and its reproducibility limitation.
- [x] Record current public tools, commands, skills, agents, package resources, parameter schemas, result shapes, and per-alias companion requirements at their canonical package owners; retain the original `pi-compound-game-dev` repository as the sole historical comparison source.
- [x] Complete the exact legacy reference-path and parameter/result mapping inventory, assign every reference to its co-located owner, and identify any remaining multi-package lazy-read consumers before moving resources.
- [x] Add fixture-based behavior tests for artifact search before moving it.
- [x] Record which current package-validation assertions are structural contracts, behavioral claims, safety wording, or historical residue.
- [x] Convert the completed research into proposed ADRs under `docs/decisions/0001-0005` for registries, profile composition, reference discovery, operation-scoped VCS routing, and recoverable cutover.
- [x] Obtain decision-owner acceptance of ADRs 0001-0005.
- [x] Record and approve the compatibility measurement owner/window before extraction begins.
- [x] Complete the contract-ownership and Pi-lifecycle research gates.
- [x] Complete the provider-arbitration research gate.
- [x] Complete the resource-read research gate.
- [x] Complete the cutover and persisted-state research gates.
- [x] Publish the durable package-composition and recoverable-cutover decisions in `docs/decisions/0002-explicit-game-dev-package-composition.md` and `docs/decisions/0005-recoverable-package-and-state-cutover.md`.
- [x] Add initial package-owned behavioral eval cases from known failures and user corrections.

Validation:

- [x] The current package can be changed internally without losing a documented baseline of public behavior.
- [x] Every planned extraction has an owner package and a characterization suite.

### Phase 1: Shared Contracts and Reference Ownership

- [x] Define versioned contracts for repository policy, artifact profiles, and specialized workflow providers.
- [x] Co-locate references with their prompt, skill, agent, or capability owner and preserve the exact compatibility map.
- [x] Decide from the completed reference inventory whether a shared catalog/reader remains justified; if not, do not create `pi-package-references`. **Completed decision:** after co-location and packed-install validation, only the `pi-game-dev` compatibility facade remained a consumer of shared legacy-reference delivery mechanics. A second independent consumer was not demonstrated, so `pi-package-references` was not justified and was not created.
- [x] Not applicable: the post-co-location inventory did not justify `pi-package-references`; no catalog contract or shared reader was created.
- [x] Implement runtime-scoped registration tokens, atomic same-owner replacement, stale-token protection, immutable snapshots, and shutdown/reload cleanup.
- [x] Add provider conformance test helpers.
- [x] Test provider-before-consumer and consumer-before-provider load orders.
- [x] Pack each package and co-install tarballs into a neutral consumer without sibling repository paths.
- [x] Test missing, duplicate, and incompatible providers with explicit diagnostics.

Validation:

- [x] Independently loaded physical contract copies compose without module-instance sharing and separate runtime scopes remain isolated.
- [x] Missing, duplicate, and incompatible provider versions produce explicit diagnostics.
- [x] Every retained reference locator resolves intended packaged text without broad search, bounds output, reports owning package/version, and is tested from packed tarballs; ordinary filesystem access remains outside its threat model.

### Phase 2: Extract Repository Search

- [x] Move shell-free ripgrep execution, status semantics, containment, and report contracts into `pi-repo-search`.
- [x] Move Unity exclusions to a `pi-unity` provider.
- [x] Preserve native ripgrep/Git-ignore behavior without adding a Git provider package; add only the pure Git-root detection needed for operation-scoped VCS routing.
- [x] Move Plastic ignore discovery to a `pi-plastic` provider.
- [x] Retain `cg_search_repo` as a thin compatibility facade.
- [x] Add policy conformance tests and clean-install integration tests.

Validation:

- [x] Generic search has no Unity or Plastic imports or constants.
- [x] Installing providers restores current Compound Game Dev behavior.
- [x] A repository with neither provider receives generic behavior only.

### Phase 3: Extract Project Artifacts and Todo Lifecycle

- [x] Split artifact indexing, parsing, filtering, ranking, freshness, locking, and formatting into pure modules.
- [x] Move the canonical implementation into `pi-project-artifacts`.
- [x] Replace hardcoded Unity fields with a Unity artifact profile.
- [x] Implement deterministic, atomic file-todo lifecycle tools.
- [x] Convert `file-todos` into a thin skill over those tools.
- [x] Retain `cg_search_artifacts` as a compatibility facade.
- [x] Rebuild disposable indexes under `.pi-project-artifacts/index-v1*.json`; leave legacy `.compound-game-dev` caches untouched for rollback and never import their entries. Explicit paths replace only absent or fully validated owned cache envelopes; unrelated/garbage files and canonical path escapes block.
- [x] Do not migrate or reconcile existing project todo Markdown; canonical todo lifecycle tools operate on valid inputs and return explicit conflict diagnostics, while consuming projects own any conversion policy.
- [x] Preserve explicit Unity v1/v2 filter behavior through a versioned Unity profile; without a compatible `pi-unity`, generic unfiltered search continues while Unity-specific filters/migration block with `missing_profile`.
- [x] Update the Unity docs migrator for the canonical schema with normalized destination collision detection, complete hybrid-field authority, staging, content hashes, journaled apply/recovery, inbound-link reconciliation, and backup/VCS restore gates; validate with synthetic fixtures only under this plan.

Validation:

- [x] Fixture tests cover add/update/delete, root isolation, external edits, malformed frontmatter, filtering, ordering, and lock behavior.
- [x] Failure injection cannot leave files created or changed by canonical todo lifecycle tools in contradictory states; pre-existing conflicts block without mutation.
- [x] Seeded legacy caches and Unity v1/v2 fixtures have deterministic rebuild, migration-plan, downgrade, and recovery outcomes; legacy todo conflicts receive deterministic non-mutating diagnostics.

### Phase 4: Extract Generic Workflows

- [x] Move provider-neutral planning, work, review, triage, changelog, and loop logic into `pi-workflow`.
- [x] Replace repeated provider branches with selected provider resources.
- [x] Make publication, commit, push, PR, and tracker mutation intent explicit through exact `mutationAction`, target, and provider-routing fields. **Final post-implementation policy:** no package-owned approval tool, authorization token, sink-consumption protocol, or UI confirmation mediates execution. Directly invoked mutation tools proceed after their operation-specific validation; release and external-operation decisions remain ordinary workflow/process gates rather than runtime approval tooling.
- [x] Keep game-specific player/editor/content guidance in `pi-game-dev`.
- [x] Implement operation-scoped VCS routing from each explicit target path, with structured selection provenance; never pin VCS choice to the Pi session's startup cwd.
- [x] Compare ordinary Git roots with specialized provider roots using canonical nearest-root rules, so a Plastic Unity workspace nested beneath a Git coordination root routes to Plastic.
- [x] Keep provider applicability detection separate from command readiness/preflight so an unavailable child VCS never falls back to an enclosing provider.
- [x] Re-route immediately before mutations. Split higher-level workflows into target-scoped steps; block only single atomic VCS actions that cross provider/root boundaries.
- [x] Test workflows with Git, Plastic, hybrid/nested VCS, no VCS, Unity, non-Unity, detector failures, overrides, and missing/incompatible optional companions.

Validation:

- [x] The generic package can execute a non-game project scenario without Unity or game-development guidance.
- [x] The game profile composes generic workflows with game-specific evidence requirements.

### Phase 5: Move Agents and Integrations

- [x] Move all supplementary reviewers, researchers, and workflow agents to `pi-agents`.
- [x] Keep game-development evidence policy in `pi-game-dev` without owning an agent-definition directory.
- [x] Move Codecks, Plastic, and Unity integration guidance to owning packages/providers.
- [x] Add explicit graceful-degradation behavior when optional agent or integration runtimes are absent.

Validation:

- [x] Each agent is discoverable from its owning package.
- [x] Core workflows have a documented sequential fallback when subagents are unavailable.

### Phase 6: Rename and Thin the Game Dev Profile

- [x] Rename the surviving profile package from `pi-compound-game-dev` to `pi-game-dev`.
- [x] Reduce `pi-game-dev` to profile resources, `/cg-*` entry points or their approved successors, game-specific agents, and compatibility facades.
- [x] Implement and validate package/cache cutover plus the updated Unity docs migrator against synthetic fixtures; exclude todo conversion and do not apply the Unity migrator to real consumer projects under this plan.
- [x] Keep the legacy package as the pre-cutover baseline and test old-only, new-only, every supported degraded set, and unsupported mixed installs in both load orders; actual deprecation occurs only in the post-implementation publication/cutover follow-up.
- [x] Preserve compatibility aliases in `pi-game-dev`; defer usage measurement, alias removal, and the Unity skill rename to a post-implementation follow-up plan written from the completed package set.
- [x] Preserve `file-todos` under `pi-project-artifacts` and `unity-docs` under `pi-unity`; compatibility names remain available after this implementation plan completes.
- [x] Confirm the documented independent co-installation exposes no duplicate resources.
- [x] Keep aggregate-plus-child installation unsupported and detect it explicitly if a convenience suite is introduced later.

Validation:

- [x] A clean install of the documented package composition exposes one canonical instance of each tool, skill, command, and agent.
- [x] `pi-game-dev` contains no copied canonical implementation owned by another package.

## Deferred Post-Implementation Follow-up

After Phases 1–6 and all local validation complete, write a separate follow-up plan using the actual package versions, packed artifacts, and migration outputs. That plan owns:

- publication authorization, exact versions, release channel, and remote pushes;
- consumer package-set cutover and rollback scheduling;
- review and application of the updated Unity docs migrator against an actual consuming project with representative documents, including fixes for issues only visible in real content;
- compatibility usage measurement and any later alias removal, package deprecation, or skill rename;

Todo-document conversion is not a follow-up owned by this package effort; consuming projects define and execute it if needed. The inherited development-only `brace-expansion` advisory is an accepted risk and is not a gate for this plan or its follow-up.

None of these deferred operations blocks completing the local package decomposition. Implementation must build and test the Unity migrator's synthetic dry-run/rollback contracts, but must not perform publication, apply it to actual project documents, or remove compatibility aliases under this plan.

## Test and Evaluation Architecture

### Deterministic Unit Tests

Each package owns tests for pure behavior:

- parsers and schemas;
- path containment and root resolution;
- search matching, ranking, and status classification;
- index freshness and locking;
- state transitions and atomic writes;
- provider selection and precedence;
- output formatting and truncation;
- compatibility parameter mapping.

### Provider Conformance Tests

Every provider runs the owning core package's reusable contract suite.

Examples:

- a Unity search policy detects applicable fixtures, does nothing in non-Unity fixtures, discloses exclusions, and does not exclude authored nested folders;
- a Plastic policy resolves ignore chains and does nothing in a Git-only fixture;
- every exclusive VCS detector is read-only and cancellable, distinguishes `no_match` from indeterminate ownership, returns its nearest canonical enclosing root, and can identify ownership without conflating missing CLI readiness;
- an artifact profile adds fields and validators without changing unrelated artifact behavior.

### Pi Integration Tests

Use a fake `ExtensionAPI` where possible and isolated Pi JSON/RPC runs where runtime behavior matters:

- exact tool names, descriptions, schemas, and result details;
- thrown tool failures produce Pi `isError: true`;
- dynamic provider registration and load-order independence;
- arbitration parity under reversed registration and detector-completion order;
- Git-only, Plastic-only, nested/hybrid, equal-root tie, detector-error, timeout, override, rejected-override, and cross-workspace target fixtures;
- retained package-reference discovery/resolution, if Phase 0 proves a shared reader remains necessary;
- active tool and prompt context cost;
- compatibility facade parity;
- independently packed co-installation in both load orders;
- missing-provider and duplicate package/reference detection where applicable;
- registry reload, unregister, stale-token, and cross-project isolation behavior;
- `sourceInfo` provenance for every registered tool and command;
- structured execution provenance for facade, canonical implementation, selected providers, fallback decisions, owners, and contract versions;
- consistent missing/incompatible-provider diagnostics across interactive, print, and JSON/RPC modes.

### Behavioral Skill and Prompt Evals

Keep provider-backed evaluations outside ordinary `npm test`. Use package-local `evals/` suites generated/reviewed with `pi-skill-evals`.

Initial suites:

```text
pi-project-artifacts/evals/file-todos/
pi-project-artifacts/evals/artifact-research/
pi-repo-search/evals/using-repo-search/
pi-workflow/evals/workflow-plan/
pi-workflow/evals/workflow-review/
pi-game-dev/evals/game-dev-review/
```

Use baseline, available, and forced conditions where applicable. Include explicit, implicit, contextual, and negative-control prompts.

Important scenario dimensions:

- Git-only, Plastic-only, and no-VCS projects;
- Unity and non-Unity projects;
- optional companion present or absent;
- default and custom artifact roots;
- local-only versus publication-authorized work.

Prefer pairwise scenario coverage over a full Cartesian product, then add regressions from observed failures.

### Replace Source-String Validation Carefully

Classify current assertions before removal:

- retain small structural/package contract checks;
- convert behavioral claims into fixture tests;
- convert provider behavior into conformance tests;
- convert agent outcomes into behavioral evals;
- retain literal safety wording checks only where exact wording is itself a contract.

## Acceptance Criteria

### Package Decomposition

- [x] The code-only capability-registry kernel is independently testable and registers no Pi resources.
- [x] References are co-located with owners; any extracted `pi-package-references` capability is justified by multiple independent consumers and remains independently testable.
- [x] Generic repository search is independently installable and has no Unity/Plastic implementation dependency.
- [x] Project artifact indexing and todo lifecycle are independently installable.
- [x] Generic workflow orchestration is independently installable and usable outside game development.
- [x] `pi-game-dev` is a thin profile rather than the canonical owner of generic implementations.
- [x] Existing domain packages own their integrations.

### Composition

- [x] Provider registration is versioned, observable, and load-order independent.
- [x] VCS behavior is selected per operation target, not per session: ordinary Git and specialized provider roots use canonical nearest-root rules; ambiguity, detector issues, rejected overrides, and incompatible catalogs block provider-specific work with structured diagnostics.
- [x] Orthogonal providers compose without copied conditional guidance.
- [x] Package resources resolve by owning package rather than one Compound Game Dev root.
- [x] Clean installs do not depend on the parent coordination workspace layout.

### Testability and Evaluation

- [x] Every canonical tool implementation has fixture-based deterministic tests.
- [x] Every provider has conformance tests.
- [x] Every skill whose value depends on model behavior has positive and negative behavioral evals.
- [x] Skill evals compare against a no-skill baseline where retirement or simplification is under consideration.
- [x] Provider-backed evals remain opt-in and separate from ordinary package tests.

### Cutover and Tooling Safety

- [x] Compatibility facades delegate to one canonical implementation and disclose effective execution provenance.
- [x] Missing or incompatible optional packages produce structured fallback/blocking diagnostics with remediation and remaining uncertainty.
- [x] The implemented package-cutover matrix matches the documented old-only, new-only, supported degraded, unsupported mixed, and rollback cases; compatibility removal remains deferred.
- [x] The Unity docs migrator passes synthetic collision, interruption, link, backup, and recovery fixtures; actual-project validation remains deferred.
- [x] Tool errors use Pi's actual thrown-error contract.
- [x] Changelogs keep implementation work under `## Unreleased`; exact package versions and release channels are chosen once in the publication follow-up rather than through iterative corrective bumps.
- [x] Each child package passes secret review and `npm pack --dry-run`; passing produces release-ready evidence but does not authorize publication.

## Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Too many small packages increase installation and release overhead. | Users face confusing package combinations and maintainers face version coordination. | Keep boundaries outcome-oriented, provide one documented profile composition, and avoid splitting tiny reference-only fragments. |
| A universal provider framework becomes more complex than current conditionals. | More abstraction with less clarity. | Define narrow registries per capability and require a second provider/fixture before generalizing. |
| A future convenience suite is installed alongside its child packages. | Tools become load-order dependent, commands gain numeric suffixes, and skills shadow one another. | Keep `pi-game-dev` profile-only; if a suite is later introduced, give it a separate name, document suite-or-children installation, and diagnose mixed installs. |
| Compatibility facades become permanent. | Duplicate APIs and maintenance burden remain. | Give each facade a removal criterion and migration table. |
| Behavioral evals overfit one model. | Misleading confidence and unnecessary prompt complexity. | Use real failure cases, multiple trials, negative controls, and baseline comparisons. |
| Updated Unity migration tooling corrupts solution documents. | Classification, links, or authored content may be lost. | Use synthetic collision/recovery fixtures now; defer actual-project review and application to a dedicated follow-up. Todo conversion remains consumer-owned. |

## Decision Clarifications and Deferred Question

Compatibility aliases are active by default when `pi-game-dev` is installed during the compatibility window; users may filter the profile package, but aliases are not individually opt-in. File todos remain in `pi-project-artifacts` for this decomposition; any later split requires a separate plan after canonical lifecycle tools stabilize.

A post-implementation ownership refinement assigns every supplementary agent, including the now provider-neutral `cg-repo-researcher`, to `pi-agents`; `pi-game-dev` retains game-development evidence policy but no agent-definition directory. The catalog may be disabled independently through Pi's native package-extension filtering while compatibility references remain enabled. Preserve current agent names through the compatibility window; later renaming requires a separate measured change.

## Evidence Index

References use paths relative to `<workspace-root>`.

- **E1:** `pi-compound-game-dev/extensions/artifact-search.ts:9-155,236-629,722-1034,1048-1227` — artifact indexing, ranking, freshness, formatting, dirty tracking, and Pi registration currently share one extension file.
- **E2:** `pi-compound-game-dev/extensions/repo-search/core.ts:5-267`; `pi-compound-game-dev/extensions/repo-search.ts:23-174,241-354` — reusable ripgrep execution is already partly separated, while Unity and Plastic policies remain in the registered tool.
- **E3:** `pi-compound-game-dev/extensions/read-reference.ts:29-55,78-125` — reference loading is constrained to the current package root.
- **E4:** `pi-compound-game-dev/tests/package-validation.test.ts:1-347` — package validation relies heavily on source-string and package-shape assertions.
- **E5:** `pi-compound-game-dev/tests/repo-search.test.ts:1-147` — repository search already has useful pure and temporary-fixture behavior tests.
- **E6:** `pi-compound-game-dev/skills/file-todos/SKILL.md:7-71` — todo lifecycle is currently primarily an instruction and file convention.
- **E7:** `docs/research/2026-07-25-pi-package-composition-spike.md` — completed composition research and chosen registry/co-installation architecture.
- **E8:** `docs/research/2026-07-25-pi-registry-ownership-lifecycle-spike.md`; `docs/research/prototypes/pi-registry-lifecycle-spike.mjs` — contract ownership decision and executable reload/cross-project lifecycle evidence.
- **E9:** Pi package documentation, `docs/packages.md` under the installed Pi distribution — separate module roots, bundled resource paths, and package identity rules.
- **E10:** Pi extension and SDK documentation, `docs/extensions.md` and `docs/sdk.md` under the installed Pi distribution — event bus, lifecycle/reload, source provenance, dynamic registration, and duplicate command behavior.
- **E11:** `pi-subagents/registry.ts`; `pi-agents/extensions/register-subagents.ts` — existing cross-package `Symbol.for(...)` registry pattern.
- **E12:** `pi-skill-evals/docs/methodology.md`; `pi-skill-evals/docs/getting-started.md` — package-local eval ownership, baseline/available/forced conditions, deterministic-first grading, and negative controls.
- **E13:** `docs/research/2026-07-25-pi-provider-arbitration-spike.md`; `docs/research/prototypes/pi-provider-arbitration-spike.mjs` — deterministic exclusive-provider contract, hybrid/nested workspace policy, override/error semantics, and executable fixture matrix.
- **E14:** `docs/research/2026-07-25-pi-package-resource-ownership-spike.md`; `docs/research/prototypes/pi-package-resource-spike.mjs` — installed-reference inventory and a validated shared-reader option; the package boundary is deferred pending post-co-location demand.
- **E15:** `docs/decisions/0002-explicit-game-dev-package-composition.md`; `docs/decisions/0005-recoverable-package-and-state-cutover.md` — durable package-composition, rollback, and authoritative-state boundaries.
- **E16:** `docs/guides/2026-07-26-pi-game-dev-consumer-update-guide.md`; `docs/guides/2026-07-26-pi-game-dev-unity-solution-doc-update-guide.md` — operational consumer cutover and separately authorized Unity-document migration procedures.
- **E17:** the retained `pi-compound-game-dev` repository — the sole historical comparison source; current contracts live at their canonical package owners.

## Validation Baseline

As of 2026-07-25:

- `cd pi-compound-game-dev && npm test` passes package validation, repository search, and file-todo portable-shell tests.
- `cd pi-compound-game-dev && npm pack --dry-run` completes successfully with the reviewed package contents.
- Composition research is recorded in `docs/research/2026-07-25-pi-package-composition-spike.md` and incorporated into this plan.
- Existing unrelated changes in the parent coordination repository were left untouched.
