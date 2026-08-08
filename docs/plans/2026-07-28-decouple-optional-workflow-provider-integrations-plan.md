---
title: "Decouple Optional Workflow Provider Integrations"
status: "done"
packages:
  - "pi-codecks"
  - "pi-plastic"
  - "pi-unity"
  - "pi-subagents"
tags:
  - "fix"
---
# Decouple Optional Workflow Provider Integrations

## Problem

`pi-codecks`, `pi-plastic`, `pi-unity`, and `pi-subagents` provide useful standalone tools, but each currently declares `@aefree/pi-workflow` as a hard dependency and has at least one static runtime import of its contracts. If the workflow package is absent from an installation, loading the affected extension can fail even though preflight/provider composition is optional.

This is distinct from disabling the `pi-workflow` extension. When the package is physically installed but its extension is disabled, core tools work and provider registrations are inert. The desired contract is stronger: when the package is absent, core tools, skills, and non-workflow extensions still load; only workflow-provider or agent-runtime registration is omitted.

## Goals

- Make workflow composition optional in all four packages.
- Preserve current behavior when `@aefree/pi-workflow` is installed.
- Do not weaken target validation, VCS routing, tracker readiness, Unity safety, or subagent trust behavior when workflow composition is available.
- Do not make core package loading depend on preflight, active-tool history, or session state.
- Test packed/core installations without `@aefree/pi-workflow`.

## Design

### Shared optional-integration rule

Each package must isolate workflow integration behind a narrowly scoped dynamic import at session startup or a dedicated extension boundary.

- Catch only an error proving that the requested `@aefree/pi-workflow` contract module itself is absent.
- Re-throw errors from a present but broken/incompatible workflow package; do not silently hide them.
- When absent, skip only workflow-provider/runtime registration and retain all core tools, skills, reference registration, and unrelated provider integrations.
- Move `@aefree/pi-workflow` from a production dependency to an optional peer dependency where package-manager semantics permit; retain it as a development dependency for typechecking and tests.
- Preserve a session-scoped registration token when available; cleanup must be tied to the matching `sessionManager` so stale shutdown cannot unregister a newer session.

### `pi-codecks`

- Remove the main-extension static workflow registry import.
- Lazily load the registry and `tracker.codecks` provider only on `session_start`.
- Keep current strict resource targets (`codecks:{deck|card|milestone|run}:<uuid>`), credential-safe readiness, and session reload behavior when workflow is present.
- With workflow absent, retain dynamic Codecks tool loading and public-reference behavior without emitting a provider error.

### `pi-plastic`

- Make `extensions/repository-search-provider.ts` tolerate an absent workflow contract while retaining repository-search policy and legacy-reference registration.
- Preserve `vcs.plastic` marker applicability/readiness behavior when workflow is present.
- Replace single mutable lifecycle tokens with scope-safe registration bookkeeping if needed, and test start A → start B → shutdown A without losing B.

### `pi-unity`

- Remove the main-index static workflow registry import.
- Lazily register `engine.unity` during session startup only when workflow contracts resolve.
- Retain all Unity tools, migration services, repository policy, and package references when workflow is absent.
- Preserve current exact-copy provider guidance and no-Unity-launch deterministic coverage when workflow is present.

### `pi-subagents`

- Split the optional `AgentExecutionRuntimeV1` bridge from the main `subagent`/`subagent_list` extension load path.
- Keep agent discovery, trust gates, and direct delegation usable without workflow.
- Register the workflow execution runtime only when contracts resolve and a verified/injected launcher is available.

## Validation

For each package:

1. Existing full deterministic package tests pass with workflow installed.
2. A packed or isolated fixture without `@aefree/pi-workflow` loads the package’s core extension(s), registers expected core tools, and performs no workflow registration.
3. A present-but-broken workflow-contract import fails visibly rather than being treated as absent.
4. Workflow-present session/reload tests still prove exact provider/runtime registration and matching cleanup.
5. `npm pack --dry-run`, package inventory review, `git diff --check`, and changed-file sensitive-path scans pass.

No provider-backed evals, live Codecks calls, Plastic commands, Unity launches, pushes, releases, or version bumps are required.

## Execution Order

1. **Plastic first:** establish reusable optional-import and session-token lifecycle patterns around the highest-risk VCS provider.
2. **Codecks and Unity in parallel:** apply the proven optional-provider pattern to their independent main extensions.
3. **Subagents:** split the optional runtime bridge without changing normal delegation semantics.
4. **Cross-package check:** verify each package in a workflow-absent fixture and each changed package with workflow installed.

## Implementation Outcome

Completed on package feature branches:

- `pi-codecks` `optional-workflow-composition`: `093b156`
- `pi-plastic` `optional-workflow-composition`: `ac19eac`
- `pi-unity` `optional-workflow-composition`: `6245df7`
- `pi-subagents` `optional-workflow-composition`: `3a0babc`

Each lane added workflow-absent, workflow-present, and broken-contract deterministic coverage, while retaining normal package validation. Provider-backed evaluations and live external operations were not run.

## Acceptance Criteria

- Removing `@aefree/pi-workflow` does not prevent core Codecks, Plastic, Unity, or Subagents functionality from loading.
- With workflow installed, `tracker.codecks`, `vcs.plastic`, `engine.unity`, and `AgentExecutionRuntimeV1` retain their existing scoped registration behavior.
- No package treats an active tool, prior conversation, or stale session manager as proof that workflow composition is available.
- Optional-import handling does not hide malformed or incompatible installed workflow modules.
- All changed packages have deterministic absence and normal-composition coverage.
