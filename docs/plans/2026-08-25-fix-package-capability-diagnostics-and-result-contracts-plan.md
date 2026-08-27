---
title: "Package Prerequisite Executable Diagnostics"
status: implemented
packages:
  - pi-file-discovery
  - pi-plastic
tags:
  - fix
  - reliability
  - diagnostics
---
# Package Prerequisite Executable Diagnostics

## Purpose

Warn the user when a loaded package cannot resolve a prerequisite executable that should have been installed and configured before an agent uses the package tool. The target user runs Pi across multiple workspaces and machines; a missing or stale executable setting should be visible at session startup rather than discovered later through downstream agent errors.

This plan is public-safe. It describes generic environment-variable names and package behavior only. It must not add user paths, project names, account details, credentials, session transcripts, or private fixtures to a publishable package.

This plan does not authorize release, publication, version changes, or automatic repair of a user's environment. Implementation will use parallel package-specific subagent lanes on repository-local feature branches; the coordinating agent owns this plan file and progress tracking.

## Problem statement

Several package capabilities rely on local prerequisites:

- `pi-file-discovery` needs a trusted `rg` executable.
- `pi-plastic` may need a patch-compatible diff executable when the configured patch route cannot use a safe fallback.

Today, a caller can learn about some prerequisites only after a task-specific tool call fails. That creates repeated failed calls and makes failures look similar to ordinary project failures.

The desired outcome is a bounded, actionable prerequisite warning:

- warn once when a loaded package can prove a configured executable is invalid or a required executable cannot be resolved;
- tell the user which public setting or installation prerequisite to fix;
- keep existing tool-time validation as a fallback, without introducing a new cross-package result contract;
- preserve explicit user control: diagnostics must never install software, change `PATH`, launch processes beyond a bounded executable probe, or modify a workspace.

## Scope

### In scope

1. `pi-file-discovery` executable discovery, one-time diagnostics, and schema guidance.
2. `pi-plastic` patch-backend capability diagnostics and revision-diff routing guidance.
3. Focused regression tests, public docs/skills, package safety review, and dry-run package inspection.

### Out of scope

- Changing user shell files, installing dependencies, or choosing a user's project/workspace.
- Adding a general startup warning framework to Pi core.
- Remote API failure and mutation-retry semantics; pi-codecks work is tracked separately in `2026-08-25-fix-codecks-remote-failure-result-contracts-plan.md`.
- Broad Plastic merge/checkin redesign.
- Package version bumps, publication, or release notes outside `## Unreleased` when implementation is separately authorized.

## Design constraints

- Diagnostics must be concise, deduplicated per Pi runtime, and clearly labeled as package capability warnings rather than task failures.
- Do not emit a warning merely because an optional feature is unused and unresolved; warn when a configured override is invalid, or when the package's primary supported capability is unavailable.
- Prefer explicit environment variables over guessing arbitrary filesystem locations. Safe, documented host/Pi locations may be considered only if they are already part of the package's established executable-resolution policy.
- Redact or omit configured absolute paths in warning text.
- Preserve cross-platform behavior and avoid shell-dependent executable probes.
- Reuse existing executable validation and tool-time errors; do not add result fields, enums, or error interception for this work.
- A missing environment variable is not itself an error when the documented PATH/package resolution policy finds a valid executable.

## Pi capability decision

Pi already provides the required user-facing surface: an extension can handle `session_start` and call `ctx.ui.notify(message, "warning")`. Notifications work in TUI and RPC modes when `ctx.hasUI` is true, do not enter model context, and are no-ops in print/JSON modes. Existing tool-time errors remain the fallback for headless use.

Pi also allows a `tool_result` hook to patch `details` and `isError`, but using a package-global hook to enrich thrown prerequisite errors would require identifying and transforming the package's own finalized results. That is unnecessary for the original problem and is excluded from this plan. No new structured error vocabulary, stable error-code protocol, or cross-mode result contract will be introduced.

## Implementation coordination

The coordinating agent remains responsible for scope decisions, this plan file, the lane board, progress checkboxes, review disposition, and final reporting. Package workers must not edit this plan or files outside their assigned repository.

Implementation uses one top-level asynchronous subagent workflow with two parallel mutation-capable lanes. Each lane has one writer, an explicit package `cwd`, and a repository-local feature branch. Because the packages are independent repositories, they do not require workspace-level worktrees or sequential implementation.

| Lane | Repository / `cwd` | Feature branch | Claimed source seam | Authority | Required handoff |
| --- | --- | --- | --- | --- | --- |
| File discovery | `pi-file-discovery/` | `feature/prerequisite-executable-warning` | ripgrep resolution, extension lifecycle warning, package tests/docs/changelog | Modify and commit only inside `pi-file-discovery`; no release/version change | Commit IDs, changed files, warning behavior, validation output, residual risks |
| Plastic patch backend | `pi-plastic/` | `feature/prerequisite-executable-warning` | patch executable resolution, extension lifecycle warning, package tests/docs/changelog | Modify and commit only inside `pi-plastic`; no release/version change | Commit IDs, changed files, warning behavior, validation output, residual risks |

### Worker requirements

- [x] Before editing, each worker confirms its exact repository root, clean/expected status, current branch, and creates or checks out the named feature branch without discarding pre-existing work.
- [x] Each worker reads the package manifest and applicable package guidance, then implements only its assigned lane.
- [x] Each worker reuses the package's authoritative executable resolver; warning checks must not become a second resolution policy.
- [x] Each worker uses atomic commits: each commit must represent one coherent implementation, test, or documentation change and leave the repository in an internally consistent state. Do not mix unrelated cleanup or version changes.
- [x] Each worker runs focused tests while iterating, then the package's full declared validation and packaging checks from its manifest root.
- [x] Each worker returns a durable handoff and does not merge, push, publish, or modify this coordination plan.

### Coordinator gates

- [x] Record both lane branch names, starting revisions, and repository statuses before launching mutation-capable workers.
- [x] Launch both writers in one parallel subagent workflow with distinct lane prompts and explicit `cwd` values.
- [x] Update only this plan's progress after reviewing worker handoffs and repository evidence.
- [x] Run at most one justified fresh read-only review across both final package candidates; route each accepted finding back to the sole writer for the affected package.
- [x] Verify each package branch is clean, commits are atomic and scoped, required validation passes, and no version/release change occurred.
- [x] Integrate each accepted package branch only by a verified fast-forward within that package repository; do not push or publish.
- [x] Mark every lane terminal or blocked with a named owner and next action before closing the coordination work.

## Progress tracking

| Lane | State | Branch | Implementation commits | Validation | Review | Integration |
| --- | --- | --- | --- | --- | --- | --- |
| File discovery | complete | `feature/prerequisite-executable-warning` | `c2a93ef` | `npm test`; `git diff --check`; privacy scan; `npm pack --dry-run` passed | coordinator diff review passed | fast-forwarded to local `main`; feature branch retained |
| Plastic patch backend | complete | `feature/prerequisite-executable-warning` | `5518dc0` | `npm test`; `git diff --check`; privacy scan; `npm pack --dry-run` passed | coordinator diff review passed | fast-forwarded to local `main`; feature branch retained |

Allowed states are `pending`, `in progress`, `blocked`, and `complete`. The coordinator updates this table from repository evidence, not worker assertion alone.

## Phase 0 — Prerequisite and notification inventory

- [x] Inspect each package's existing executable-resolution helper and tests; reuse the same precedence and validation rules for startup diagnostics rather than creating a second resolver.
- [x] Confirm which executable is truly required on each supported platform and when an environment variable is required versus an optional override of valid PATH resolution.
- [x] Surface warnings from `session_start` with `ctx.ui.notify(..., "warning")` only when `ctx.hasUI`; do not use `sendMessage` or inject model context.
- [x] Define process-scoped deduplication that survives session replacement/reload, while allowing a later Pi process to re-evaluate corrected configuration.
- [x] Confirm every named environment variable and installation prerequisite is public and documented.
- [x] Define privacy-safe warning text that names the setting and required executable without printing the configured absolute path.

**Gate:** each package has one authoritative executable-resolution policy and a UI-only, process-deduplicated warning seam; no structured result-contract work remains.

## Phase 1 — File discovery prerequisite diagnostics

Target package: `pi-file-discovery`.

- [x] Preserve explicit `PI_FILE_DISCOVERY_RG_PATH` as the highest-precedence trusted override.
- [x] Verify the existing PATH and package-approved Pi/runtime executable discovery paths with non-shell process checks.
- [x] When no usable trusted `rg` is available, emit one runtime-scoped startup/capability warning with the exact environment-variable remedy; do not repeat it for every search.
- [x] When an explicit override is present but missing, non-executable, or unsuitable, warn with the corrective action without dumping the full local path.
- [x] Keep the existing `discover_candidate_files` fail-closed tool-time error when no executable exists; do not add a new result contract.
- [x] Keep the existing TypeBox schema bounds for `maxExcerptsPerCandidate` (`1..5`); Pi exposes those bounds before invocation and the package validator already states the accepted range. No additional schema work is required.
- [x] Add deterministic tests for override precedence, invalid override, PATH resolution, unavailable executable, one-time warning behavior, and capability diagnostics.

**Gate:** a fresh Pi runtime reports one actionable warning instead of repeated opaque search failures, while valid installations retain current behavior and no path/private data is exposed.

## Phase 2 — Plastic patch-backend prerequisite diagnostics

Target package: `pi-plastic`.

- [x] Inventory the patch executable resolution order, including `PI_PLASTIC_PATCH_EXECUTABLE`, supported fallback behavior, and platform contracts.
- [x] Emit one process-scoped startup warning when an explicit patch override is invalid, or when the current platform has no safe documented default and `PI_PLASTIC_PATCH_EXECUTABLE` is therefore required but unset. Remain silent when the established fallback resolves a valid backend.
- [x] Preserve the existing actionable `plastic_patch` tool-time error when no safe backend is available; improve its prose only if the startup-warning work reveals a concrete gap.
- [x] Keep ordinary status and text-diff operations usable when optional patch generation is unavailable.
- [x] Retain the existing `plastic_diffRevisions` schema, runtime guard, README, and skill guidance: it requires two file-qualified revisions, while workspace-vs-revision uses `plastic_diffFile`. No additional routing-doc change is required.
- [x] Add tests for override validation, fallback selection, warning deduplication, no-backend behavior, and preservation of the existing diff-routing contract.

**Gate:** a missing required patch executable setting is visible before an agent attempts `plastic_patch`, without breaking unrelated Plastic workflows or broadening merge/checkin scope.

## Phase 3 — Public guidance and validation

These checks are performed independently in each package lane and recorded in the progress table before integration.

- [x] Update public README/skill/tool guidance for each selected package with prerequisite setup, one-time diagnostic meaning, and preferred recovery paths.
- [x] Use generic examples such as `<absolute-path-to-rg>`; do not publish a developer's local path or account data.
- [x] Add focused unit/integration tests in each affected package, then run each package's full declared validation suite from its own repository root.
- [x] Run `git diff --check`, secret/private-path review, and `npm pack --dry-run` for every changed package.
- [x] Use at most one justified read-only review of the final public diff; resolve accepted findings and rerun affected validation.
- [x] Add concise `## Unreleased` changelog entries only when implementation is authorized; do not bump versions.

## Acceptance criteria

- [x] File discovery emits at most one actionable runtime diagnostic when no trusted `rg` can be resolved, and valid configured/PATH resolution remains silent.
- [x] Plastic reports invalid/missing patch-backend configuration without blocking unrelated read-only Plastic tools.
- [x] Existing TypeBox bounds and Plastic schema/runtime/skill guidance prevent the known file-discovery excerpt-limit and diff-routing misuse cases; preserve them with regression coverage.
- [x] All new diagnostics are public-safe, bounded, deduplicated, and platform-tested where applicable.
- [x] Affected package tests, privacy review, and dry-run package inspection pass.

## Risks and stop conditions

### Startup diagnostics become noisy or misleading

Mitigation: emit only for provable invalid/unavailable required capability, deduplicate per runtime, and test valid optional-feature cases. Stop if the host cannot surface a warning without making it repeated model context; use an explicit diagnostic/status action instead.

### Environment detection leaks private machine information

Mitigation: do not publish raw paths by default; use generic remedies and redact override values in normal text. Stop if a required diagnostic cannot meet package privacy policy.

### Scope expands into unrelated workflow redesign

Mitigation: keep Plastic work to patch capability. Escalate any merge, checkin, release, or broad scheduler/subagent proposal.

## Related plan

Codecks remote error consistency is tracked independently in `2026-08-25-fix-codecks-remote-failure-result-contracts-plan.md`. It has its own result-contract decisions and is not a prerequisite for these executable warnings.
