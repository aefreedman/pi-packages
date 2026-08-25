---
title: "Package Capability Diagnostics and Tool Result Contract Hardening"
status: proposed
packages:
  - pi-file-discovery
  - pi-unity
  - pi-codecks
  - pi-plastic
tags:
  - fix
  - reliability
  - diagnostics
---
# Package Capability Diagnostics and Tool Result Contract Hardening

## Purpose

Make package tools fail less opaquely when a required local executable or service is unavailable, and make machine-readable tool results accurately represent operational failure. The target user runs Pi across multiple workspaces and machines; a fresh agent must be able to distinguish a project/test failure from a missing local prerequisite without access to private session history or machine-specific notes.

This plan is public-safe. It describes generic environment-variable names and package behavior only. It must not add user paths, project names, account details, credentials, session transcripts, or private fixtures to a publishable package.

This plan does not authorize release, publication, version changes, or automatic repair of a user's environment.

## Problem statement

Several package capabilities rely on local prerequisites:

- `pi-file-discovery` needs a trusted `rg` executable.
- `pi-plastic` may need a patch-compatible diff executable when the configured patch route cannot use a safe fallback.
- `pi-unity` needs either a reachable connected Pipeline Editor or an exact Unity Editor executable for the selected project/version.

Today, a caller can learn about some prerequisites only after a task-specific tool call fails. That creates repeated failed calls and makes failures look similar to ordinary project failures. Separately, some remote API failures can appear as successful tool transport results even though the requested mutation was not completed.

The desired outcome is bounded, actionable capability reporting:

- warn once when a loaded package can prove a configured executable is invalid or no safe executable can be resolved;
- retain tool-time/project-specific checks where startup cannot know the selected project or Unity version;
- expose stable error classification and a safe next action without leaking local paths by default;
- preserve explicit user control: diagnostics must never install software, change `PATH`, launch Unity, reconnect services, retry mutations automatically, or modify a workspace.

## Scope

### In scope

1. `pi-file-discovery` executable discovery, one-time diagnostics, and schema guidance.
2. `pi-plastic` patch-backend capability diagnostics and revision-diff routing guidance.
3. `pi-unity` structured connected/batch capability failures and stable test-artifact handoff.
4. `pi-codecks` accurate non-2xx failure signaling and retriability metadata.
5. Focused regression tests, public docs/skills, package safety review, and dry-run package inspection.

### Out of scope

- Changing user shell files, installing dependencies, or choosing a user's project/workspace.
- Adding a general startup warning framework to Pi core.
- Automatically retrying Codecks writes or any other mutation.
- Replacing connected Unity Pipeline validation with batch mode, or launching/restarting Unity automatically.
- Broad Plastic merge/checkin redesign.
- Package version bumps, publication, or release notes outside `## Unreleased` when implementation is separately authorized.

## Design constraints

- Diagnostics must be concise, deduplicated per Pi runtime, and clearly labeled as package capability warnings rather than task failures.
- Do not emit a warning merely because an optional feature is unused and unresolved; warn when a configured override is invalid, or when the package's primary supported capability is unavailable.
- Prefer explicit environment variables over guessing arbitrary filesystem locations. Safe, documented host/Pi locations may be considered only if they are already part of the package's established executable-resolution policy.
- Redact or omit absolute paths in default diagnostic text. Structured details may expose a user-provided override only when existing package privacy policy permits it.
- Preserve cross-platform behavior and avoid shell-dependent executable probes.
- Use stable result fields/enums, not prose matching, for callers that need to branch.
- Do not claim a tool operation passed because the extension process completed successfully; separate transport, infrastructure, compile/test, and remote-operation outcomes.

## Proposed result contract

Where compatible with existing Pi tool-result details, use a bounded shape such as:

```json
{
  "ok": false,
  "failureKind": "missing_prerequisite",
  "capability": "file_discovery",
  "retriable": false,
  "nextAction": "Set PI_FILE_DISCOVERY_RG_PATH to an absolute executable path and restart Pi."
}
```

Allowed `failureKind` values must be package-specific but drawn from a small documented vocabulary: `missing_prerequisite`, `invalid_configuration`, `unavailable_service`, `operation_conflict`, `compile_failure`, `test_failure`, `remote_failure`, `validation_failure`, and `unknown`. Existing human-readable summaries remain concise and compatible.

## Phase 0 — Baseline and compatibility inventory

- [ ] Inspect each package's extension lifecycle hooks, result/details conventions, executable-resolution helpers, and current public tests.
- [ ] Identify how a one-time diagnostic can be surfaced without becoming model-visible repeated context or affecting unrelated packages.
- [ ] Record backward-compatibility constraints for existing text output, JSON/RPC output, and `isError` behavior.
- [ ] Confirm every proposed environment variable is already public/documented or add public documentation before relying on it.
- [ ] Define privacy-safe diagnostic text and structured-detail redaction rules.

**Gate:** the implementation has a package-local diagnostic seam and a compatibility matrix; no package assumes access to a particular user's shell, filesystem, or session logs.

## Phase 1 — File discovery prerequisite diagnostics

Target package: `pi-file-discovery`.

- [ ] Preserve explicit `PI_FILE_DISCOVERY_RG_PATH` as the highest-precedence trusted override.
- [ ] Verify the existing PATH and package-approved Pi/runtime executable discovery paths with non-shell process checks.
- [ ] When no usable trusted `rg` is available, emit one runtime-scoped startup/capability warning with the exact environment-variable remedy; do not repeat it for every search.
- [ ] When an explicit override is present but missing, non-executable, or unsuitable, classify it as `invalid_configuration` and name the corrective action without dumping the full local path by default.
- [ ] Keep `discover_candidate_files` fail-closed when no executable exists, but return the same structured capability classification so an agent can stop retrying.
- [ ] Improve the tool schema/description so `maxExcerptsPerCandidate` limits are visible before invocation and validation failures state the accepted range.
- [ ] Add deterministic tests for override precedence, invalid override, PATH resolution, unavailable executable, one-time warning behavior, and schema-bound diagnostics.

**Gate:** a fresh Pi runtime reports one actionable warning instead of repeated opaque search failures, while valid installations retain current behavior and no path/private data is exposed.

## Phase 2 — Plastic patch-backend diagnostics and diff guidance

Target package: `pi-plastic`.

- [ ] Inventory the patch executable resolution order, including `PI_PLASTIC_PATCH_EXECUTABLE`, supported fallback behavior, and platform contracts.
- [ ] Emit one capability warning only when an explicit patch override is invalid or no safe patch backend can be resolved for a requested/supported patch capability.
- [ ] Return `missing_prerequisite` or `invalid_configuration` with a public next action rather than backend-specific process noise.
- [ ] Keep ordinary status and file-diff operations usable when only optional patch generation is unavailable.
- [ ] Clarify `plastic_diffRevisions` documentation/schema examples: it accepts file-qualified revision comparisons; workspace-vs-revision users should use `plastic_diffFile`.
- [ ] Add tests for override validation, fallback selection, warning deduplication, no-backend behavior, and the two diff-routing cases.

**Gate:** patch configuration failures are visible early and actionable without breaking unrelated Plastic workflows or broadening merge/checkin scope.

## Phase 3 — Unity capability classification and artifact handoff

Target package: `pi-unity`.

- [ ] Preserve `unity_project_status` as the non-mutating project-scoped preflight surface; it is the correct place to evaluate project version, exact editor resolution, lock state, and connected Pipeline reachability.
- [ ] Add structured classification to connected compile/test failures: unavailable Pipeline, conflicting active operation, dispatch uncertainty, compile failure, test failure, and timeout/unknown terminal evidence.
- [ ] Return a concise, non-automatic next action for each infrastructure state, such as wait for an active test, use the connected editor, or configure an exact editor path for the batch route.
- [ ] Do not classify an actual compiler diagnostic or failed assertion as package failure.
- [ ] Have successful connected and batch test operations return stable artifact references/paths (result XML, log, and operation identity where available) suitable for direct `unity_inspect_artifacts` use.
- [ ] Let artifact inspection accept that stable reference in addition to a raw path, or document a deterministic handoff shape that avoids callers guessing transient filenames.
- [ ] Preserve exact-project identity checks, bounded output, no automatic Editor launch/restart, and the existing connected-versus-batch routing boundary.
- [ ] Add fixtures for unavailable Pipeline, active-test conflict, missing exact editor, compiler failure, test failure, successful artifact handoff, missing artifact, and bounded timeout uncertainty.

**Gate:** callers can reliably identify infrastructure versus project failures, and a test result can be inspected without reconstructing a temporary artifact filename.

## Phase 4 — Codecks remote failure semantics

Target package: `pi-codecks`.

- [ ] Trace every HTTP response path for read and mutation tools, including bulk workflows.
- [ ] Ensure non-2xx HTTP responses set `isError: true` and include `failureKind: "remote_failure"`.
- [ ] Include bounded, sanitized status/code metadata and an explicit `retriable` classification where the request semantics permit it.
- [ ] Do not automatically retry a write or hide an ambiguous mutation outcome; preserve idempotency/confirmation safeguards.
- [ ] Confirm successful dry-run, apply, partial, indeterminate, and definitely-unsent bulk states retain their existing distinct semantics.
- [ ] Add regression coverage for representative 4xx, retriable 5xx, malformed response, successful update, and ambiguous mutation outcomes.

**Gate:** agents cannot mistake a failed remote mutation for success, while the package makes no unsafe automated retry decision.

## Phase 5 — Public guidance and validation

- [ ] Update public README/skill/tool guidance for each selected package with prerequisite setup, one-time diagnostic meaning, and preferred recovery paths.
- [ ] Use generic examples such as `<absolute-path-to-rg>` and `<unity-editor-executable>`; do not publish a developer's local path or account data.
- [ ] Add focused unit/integration tests in each affected package, then run each package's full declared validation suite from its own repository root.
- [ ] Run `git diff --check`, secret/private-path review, and `npm pack --dry-run` for every changed package.
- [ ] Use at most one justified read-only review of the final public diff; resolve accepted findings and rerun affected validation.
- [ ] Add concise `## Unreleased` changelog entries only when implementation is authorized; do not bump versions.

## Acceptance criteria

- [ ] File discovery emits at most one actionable runtime diagnostic when no trusted `rg` can be resolved, and valid configured/PATH resolution remains silent.
- [ ] Plastic reports invalid/missing patch-backend configuration without blocking unrelated read-only Plastic tools.
- [ ] Unity results distinguish infrastructure conflicts/unavailability from actual compile/test failures using stable structured data.
- [ ] Unity test operations expose a stable artifact handoff consumable by artifact inspection.
- [ ] Codecks non-2xx responses are unambiguously errors, with safe retriability metadata and no automatic write retry.
- [ ] Tool descriptions prevent the known file-discovery excerpt-limit and Plastic diff-routing misuse cases.
- [ ] All new diagnostics are public-safe, bounded, deduplicated, and platform-tested where applicable.
- [ ] Affected package tests, privacy review, and dry-run package inspection pass.

## Risks and stop conditions

### Startup diagnostics become noisy or misleading

Mitigation: emit only for provable invalid/unavailable required capability, deduplicate per runtime, and test valid optional-feature cases. Stop if the host cannot surface a warning without making it repeated model context; use an explicit diagnostic/status action instead.

### Structured result changes break consumers

Mitigation: retain existing summary text and add fields compatibly. Stop and request a compatibility decision if an existing RPC contract requires a breaking shape.

### Environment detection leaks private machine information

Mitigation: do not publish raw paths by default; use generic remedies and redact override values in normal text. Stop if a required diagnostic cannot meet package privacy policy.

### Unity changes broaden lifecycle authority

Mitigation: preserve project-status preflight and explicit route selection. Stop if a proposed recovery would launch, restart, close, or silently switch Unity execution routes.

### Codecks retry semantics risk duplicate mutation

Mitigation: classify retriability but never automatically retry writes. Stop if the upstream response cannot distinguish definitely-unsent from indeterminate mutation state.

### Scope expands into unrelated workflow redesign

Mitigation: keep Plastic work to patch capability and diff guidance, and keep Unity work to result classification/artifact handoff. Escalate any merge, checkin, release, or broad scheduler/subagent proposal.
