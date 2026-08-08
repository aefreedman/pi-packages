---
title: Add Guarded UnityYAMLMerge Support to pi-plastic — Implementation Plan
status: pending
packages:
  - pi-plastic
tags:
  - feature
  - unity
  - plastic-scm
---
# Add Guarded UnityYAMLMerge Support to pi-plastic — Implementation Plan

## Status

Planned. A bounded Windows capability investigation is complete; package implementation has not started. The prior diff-hardening work remains closed and continues to use stable text diffing for two-way inspection.

## Scope and repositories

Implementation repository:

- `<workspace-root>\pi-plastic`

Authorized mutable Plastic sandbox:

- `<plastic-test-sandbox>`

This is a workspace-level coordination artifact. Keep private machine observations and test history here; copy only public, machine-independent behavior into the publishable child package.

## Problem statement

Unity serializes scenes, prefabs, and many assets as structured YAML. Ordinary text merging can conflict even when source and destination modify independent serialized properties. Unity ships `UnityYAMLMerge`, a semantic three-way merge tool designed for this data, but `pi-plastic` neither discovers nor invokes it and cannot currently turn a Plastic `FILE_CONFLICT` path into validated base/source/destination inputs.

Plastic's per-user merge-tool registration on the investigated Windows machine already contains the conventional `@basefile`, `@sourcefile`, `@destinationfile`, and `@output` template for `.prefab` and `.unity`. That registration points to a removed Unity version, omits headless mode, and leaves fallback behavior enabled. `pi-plastic` must not assume that global configuration is current or safe for unattended execution.

## Investigation evidence

Unity `6000.5.5f1` installs a 64-bit console executable at `Editor/Data/Tools/UnityYAMLMerge.exe`, with file/product version `6000.5.5.13725191`. Its bundled `mergespecfile.txt` configures fallback tools used by UnityYAMLMerge itself; it is not Plastic's merge-tool registration file.

Observed behavior from isolated temporary fixtures:

- [x] `merge -p -h --fallback none <base> <source/left> <destination/right> <output>` returned exit `0` for a non-conflicting `.unity` merge and preserved independent source and destination property changes.
- [x] A same-property conflict returned exit `2`, printed property-level conflict evidence, and still wrote a source-biased premerge candidate. A nonzero result must never be published as resolved.
- [x] `.asset` input returned exit `1` by default and merged successfully only with `--force`.
- [x] The experimental `diff` command emitted a useful property-oriented summary, but the executable's own help declares that custom format unstable.
- [x] `strip` did not mutate its inputs in the probe, but it does not provide a suitable stable public diff or merge contract for this feature.
- [x] Running `--help` alone hung and required bounded process termination; `help` produced usage text and exited nonzero. Capability probing must therefore use known-safe arguments and a timeout rather than an unbounded generic help call.

## Desired outcome

Agents can explicitly invoke a bounded semantic three-way merge for supported Unity YAML without opening dialogs, launching fallback GUI tools, overwriting workspace files prematurely, or treating a conflict candidate as success. Plastic conflict integration supplies exact contributor provenance and leaves unresolved conflicts observable.

## Design decisions

- Keep `plastic_diffFile`, `plastic_workspaceDiff`, and `plastic_diffRevisions` on the stable text backend. Do not expose UnityYAMLMerge's experimental diff format as a public contract.
- Add UnityYAMLMerge as an optional capability. `pi-plastic` must continue to work when Unity is absent.
- Resolve the executable from explicit configuration or an exact Unity project/editor version; never hardcode one Hub version as the package default.
- Invoke semantic merge with `-p -h --fallback none`.
- Treat exit `0` as a merge candidate eligible for validation and publication, exit `2` as conflicted, and other nonzero/timeout outcomes as failed or unsupported until exact-version evidence proves otherwise.
- Stage all inputs and output in package-owned storage. Publish only after exit `0`, output validation, and no-overwrite checks.
- Treat `.unity` and `.prefab` as supported by default. Require an explicit force policy for `.asset` and other extensions.
- Keep global Plastic `client.conf` inspection separate from mutation. Updating user configuration requires a dedicated explicit operation and must not happen incidentally during merge execution.

## Phase 1 — Define discovery and capability inspection

- [ ] Define precedence for one-call executable override, environment configuration, exact Unity project version, Unity Hub installation discovery, and unsupported outcome.
- [ ] Reuse a project-owned Unity executable resolver if an existing package contract can be consumed without coupling `pi-plastic` to private machine state.
- [ ] Verify candidate executable identity, console behavior, version metadata, and path containment without launching Unity Editor.
- [ ] Avoid unbounded `--help`; use a known-safe bounded probe or file-version evidence.
- [ ] Return structured capability data: available, executable source, Unity/tool version, supported extensions, and warnings about global Plastic registration.
- [ ] Add Windows and macOS path-contract tests without claiming untested macOS runtime behavior.

**Gate:** discovery is deterministic, optional, bounded, and does not mutate Unity or Plastic configuration.

## Phase 2 — Add a standalone semantic three-way merge capability

- [ ] Define a typed tool with exact base, source, destination, and new output target inputs.
- [ ] Require regular-file inputs, enforce path containment appropriate to the operation, and reject aliased input/output paths.
- [ ] Copy inputs into package-owned staging so UnityYAMLMerge cannot mutate caller files.
- [ ] Invoke `merge -p -h --fallback none` through argv-based process execution with timeout, cancellation, and bounded output.
- [ ] Use transactional no-overwrite publication for exit `0` only.
- [ ] On exit `2`, remove or quarantine the source-biased candidate and return bounded property-level conflict evidence.
- [ ] On exit `1`, timeout, launch failure, malformed output, or unsupported extension, remove package artifacts and return an actionable structured outcome.
- [ ] Validate output as nonempty Unity YAML with expected header/object structure before publication; do not claim full Unity deserialization validation outside the Editor.
- [ ] Require explicit `forceAsset=true` or equivalent for `.asset` and document the broader-risk boundary.

**Gate:** isolated fixtures distinguish `merged`, `conflicted`, `unsupported`, `failed`, and `timed_out`; only a validated `merged` result can publish output.

## Phase 3 — Prove Plastic conflict contributor extraction

- [ ] Create isolated source and destination sandbox branches beneath a test-owned parent; never conduct the fixture on `/main`.
- [ ] Commit a common Unity YAML base, independent semantic edits, and a same-property conflict fixture.
- [ ] Run the existing safe non-interactive `plastic_merge` path and capture machine-readable `FILE_CONFLICT` evidence.
- [ ] Determine the smallest stable Plastic CLI queries that provide exact base, source, and destination revisions for one conflicted item.
- [ ] Reject contributor inference based only on branch names, workspace state, or Git-style merge assumptions.
- [ ] Materialize exact contributors with package-owned `cm cat --file` handling and provenance metadata.
- [ ] Verify behavior for rename/move, deleted contributors, missing historical bytes, and multiple file conflicts.
- [ ] Restore the sandbox to its original branch and clean status while retaining only intentionally committed test history.

**Gate:** every semantic merge input is tied to an exact Plastic item revision and role, or the operation stops without changing the workspace.

## Phase 4 — Integrate with Plastic conflict resolution

- [ ] Decide whether integration belongs in a new explicit `plastic_unityYamlMerge` tool, a reviewed extension of `plastic_finalizeMerge`, or a two-step inspect/apply workflow.
- [ ] Prefer explicit per-conflict invocation over automatic handling of every merge conflict.
- [ ] Require the workspace to remain on the merge target branch before materialization, application, finalization, and checkin.
- [ ] Apply a successful semantic result to the exact conflicted workspace path only after validating contributor provenance and current workspace state.
- [ ] Re-run `plastic_status` and expose remaining `FILE_CONFLICT`, merge-in-progress, and pending-merge-link evidence.
- [ ] Never finalize or check in automatically merely because UnityYAMLMerge returned exit `0`.
- [ ] Preserve existing source/destination strategy controls for non-Unity conflicts.

**Gate:** semantic assistance cannot hide unresolved Plastic merge state or bypass target-branch and checkin safeguards.

## Phase 5 — Global Plastic registration inspection and optional repair

- [ ] Add a read-only inspection path for relevant `.unity`, `.prefab`, and optional `.asset` merge-tool registrations.
- [ ] Detect stale executable paths, missing `-h`, enabled fallback behavior, unsupported extension policy, and ambiguous command templates.
- [ ] Report the exact current versus recommended template without exposing unrelated `client.conf` contents.
- [ ] If configuration mutation is justified, design a separate explicit preview/apply operation with backup, exact expected-content/hash checks, atomic replacement, and rollback.
- [ ] Never edit user-global Plastic configuration during package load, discovery, merge execution, or routine validation.
- [ ] Keep user configuration repair optional because the package-owned typed operation should not depend on global registration.

**Gate:** inspection is safe by default; any future repair is explicit, reviewable, atomic, and independently authorized.

## Phase 6 — Tests, guidance, and package validation

- [ ] Add unit tests for discovery precedence, argv construction, extension policy, exit classification, conflict parsing, cancellation, and cleanup.
- [ ] Add fixture tests for clean merge, same-property conflict, malformed YAML, empty output, `.asset --force`, paths with spaces, Unicode, and large diagnostics.
- [ ] Add transaction tests for existing destination, publication races, executable failure, timeout, and failure-created output.
- [ ] Add sandbox-backed tests for exact Plastic contributor extraction and post-application merge state.
- [ ] Update tool loading, README, skill routing, integration guidance, troubleshooting, and `## Unreleased` without a version bump.
- [ ] State that the experimental UnityYAMLMerge diff command is not used.
- [ ] Run focused tests, full `npm test`, `git diff --check`, sensitive-data scanning, and `npm pack --dry-run` from the child package root.
- [ ] Complete one justified specialist review and remediate accepted findings.
- [ ] Confirm the sandbox is restored to its initial branch and clean state.

**Gate:** agent guidance selects semantic YAML merging only for explicit three-way conflict work, package validation passes, and publishable files contain no private Unity paths or Plastic configuration.

## Validation checklist

- [ ] No invocation can open an error dialog or fallback merge GUI.
- [ ] A non-conflicting semantic merge preserves independent changes from both contributors.
- [ ] Exit `2` is reported as conflicted even when an output file exists.
- [ ] Nonzero, timeout, and cancellation outcomes cannot modify the requested output or workspace file.
- [ ] `.asset` merging requires explicit force policy.
- [ ] Exact Plastic contributor revisions and roles are observable in results.
- [ ] Workspace application revalidates branch, path, pending state, and contributor provenance.
- [ ] Remaining Plastic conflict and merge-state evidence is visible after application.
- [ ] Global Plastic configuration is never mutated implicitly.
- [ ] The package remains functional when UnityYAMLMerge is absent.
- [ ] Full package and sandbox validation pass.

## Out of scope

- Replacing stable two-way text diffing with UnityYAMLMerge's experimental diff format.
- Launching Unity Editor to validate or save merged assets.
- Automatically accepting conflicted premerge candidates.
- Automatically finalizing or checking in a merge result.
- Silently changing user-global Plastic merge-tool configuration.
- Claiming macOS runtime support before a user-operated Mac validation slice.
- Version bumps, publication, pushes, or releases.
