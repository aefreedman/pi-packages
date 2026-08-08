---
title: "Harden pi-plastic Diff Workflows — Implementation Plan"
status: "complete"
packages:
  - "pi-plastic"
tags:
  - "fix"
---
# Harden pi-plastic Diff Workflows — Implementation Plan

## Status

Complete. The Windows diff implementation, workspace-diff reliability follow-up, merge-closeout reliability follow-up, and Windows edge-case matrix all passed their gates. Diff hardening has been released through `v0.5.2`; merge target-branch postconditions are committed as `b54c237`, and the final edge-case hardening is committed as `3c7d84a` on `fix/plastic-edge-case-hardening`. Branch integration, push, and release remain separate delivery operations.

The edge-case work introduced a distinct Windows patch-backend contract, transactional patch publication, safe branch qualification, Unicode-safe diff operands, failed historical-output cleanup, explicit added-empty semantics, and a real moved-item sandbox fixture. One Sol/high review reported no must-fix product findings; a subsequent package-safety scan found and a Terra delegate removed one private sandbox selector from a publishable test fixture. Full package tests, live sandbox validation, secret scanning, `git diff --check`, and `npm pack --dry-run` passed.

The previously deferred macOS compatibility work is explicitly transferred to `docs/plans/2026-08-08-validate-pi-plastic-macos-diff-support-plan.md`, which now owns prerequisite/tool-install checks, BSD-versus-GNU backend validation, Mac fixture execution, portability fixes, and cross-platform regression. This closed Windows plan makes no claim of validated macOS runtime behavior. UnityYAMLMerge-assisted Plastic conflict handling is separately tracked in `docs/plans/2026-08-08-feature-pi-plastic-unity-yaml-merge-support-plan.md`.

Progress:

- [x] Review the original and post-update `<Unity-project-workspace>` Pi sessions.
- [x] Identify recurring diff-tool failures, unsafe command attempts, and merge-closeout semantic confusion.
- [x] Reproduce and remediate the original Windows diff and workspace-diff reliability defects.
- [x] Enforce Plastic target-branch postconditions for branch switching and merge closeout.
- [x] Exercise the remaining Windows edge-case matrix with controlled Plastic revisions and clean sandbox restoration.
- [x] Resolve or explicitly define every newly reproduced Windows edge-case finding.
- [x] Complete one Sol/high review loop and remediate the final package-safety finding through Terra.
- [x] Validate package guidance, the full test suite, live sandbox behavior, secret safety, and publishable contents.
- [x] Transfer user-operated macOS compatibility and validation into its own implementation plan.
- [x] Transfer UnityYAMLMerge support into its own implementation plan.

## Scope and repositories

Implementation repository:

- `<workspace-root>\pi-plastic`

Mutable test workspace:

- `<plastic-test-sandbox>`

The sandbox is authorized for test mutations, including creating, editing, moving, and reverting test files and Plastic revisions needed to exercise diff behavior. Before testing, record its branch, workspace status, and existing changes. Do not overwrite or revert pre-existing work that was not created by this effort.

This plan is a workspace-level coordination artifact and remains under `docs/plans/`; it must not be copied into the publishable child package.

## Problem statement

Recent agents use pi-plastic heavily but lack a predictable, text-only path for common diff tasks. Direct `cm diff` can launch a GUI and is unsafe for unattended agent workflows. Pi correctly blocks it, but agents still attempt it when they need changed-file listings or file comparisons. The recommended `plastic_diffFile` tool works in many cases, yet its revision parameter is difficult to use correctly and its current Git-based comparison leaks implementation details, emits line-ending warnings, and can classify text-serialized Unity assets as binary.

Adjacent plumbing also needs review. Agents use raw `cm cat` commands to materialize historical file content into temporary files, and `plastic_patch` currently depends on external diff behavior. These may be valid underlying operations, but their present interfaces, revision handling, temp-file lifecycle, output bounds, and failure diagnostics have not been shown to be reliable agent-facing workflows.

GNU/POSIX `diff` was previously unavailable on the Windows PATH. It is now available and may permit a simpler text comparison backend. Unity's YAML tooling is also installed and may help with serialized `.unity`, `.prefab`, and `.asset` content, but its suitability for producing direct, non-interactive CLI diff output is unknown. `UnityYAMLMerge` is primarily documented as a semantic merge/smart-merge tool, so it must not be treated as a diff renderer until its actual CLI contract is inspected and tested. The Windows sandbox must establish the backend behavior rather than assuming either tool is suitable. macOS compatibility is a required follow-up slice after the Windows behavior is fixed and validated. The user can run focused checks on an available Mac; macOS-specific implementation should be driven by those results. The macOS system `diff` is commonly BSD-derived and may differ from GNU diff in flags, labels, diagnostics, and edge-case behavior.

## Historical baseline

The five-day session review covered 30 sessions and 609 pi-plastic calls:

- `plastic_diffFile`: 109 calls, 89 successes, 20 failures;
- direct `cm diff` attempts: 5, all safely blocked;
- successful diffs containing Git line-ending warnings: 74;
- successful results reporting files as binary: 6;
- `plastic_patch`: 2 calls, including one failure explicitly caused by missing `diff.exe` on PATH;
- direct shell `cm cat`: 3 attempts in one session, including retries adding `--raw` and changing temporary-file handling.

Observed invalid or confusing revision inputs included `base`, `rev:<number>`, `cs:head`, `cs:br:/main`, nonexistent `cs:<number>` values, and `br:/dev`. Agents repeatedly guessed revision forms after failures.

## Desired outcome

Agents can safely inspect workspace changes and text diffs without launching Plastic GUI windows, guessing opaque revision syntax, or seeing backend-specific temporary paths and warnings. The package provides clear, structured diagnostics when a requested comparison is impossible, while preserving explicit tools for advanced revision-to-revision comparisons.

## Design constraints

- Never invoke a Plastic command that may open an interactive diff GUI.
- Keep the existing direct `cm diff` guard.
- Prefer typed pi-plastic tools over shell recipes.
- Treat `diff` availability as a capability to verify, not an unconditional runtime assumption.
- Preserve Windows and macOS path semantics, spaces, Unicode, CRLF/LF, empty-file, added-file, deleted-file, and large-file behavior.
- Do not assume GNU-only `diff` flags or output; support the BSD-derived `diff` normally available on macOS.
- Keep backend process execution shell-independent where practical so quoting does not diverge between Windows shells and macOS `/bin/sh` or `zsh` environments.
- Do not classify Unity YAML as binary solely because of Git attributes or a temporary filename.
- Do not expose temporary file paths in normal user-facing output.
- Distinguish “no differences” from execution failure.
- Keep output bounded and identify truncation explicitly.
- Keep `cm cat` content retrieval and `plastic_patch` generation in the evidence-gathering scope because they directly participate in diff workflows.
- Avoid widening into unrelated merge, checkin, branch, review, or shelveset redesign unless testing proves a shared defect.

## Implementation phases

### Phase 1 — Inspect current package contracts and establish sandbox safety

- [x] Confirm `pi-plastic` has a `package.json` and identify its build, test, lint, and pack commands.
- [x] Read applicable package instructions and the `using-plastic` skill.
- [x] Locate `plastic_diffFile`, `plastic_patch`, any typed historical-content/cat capability, revision-resolution helpers, diff backend code, direct-command guard, schemas, routing, and tests.
- [x] Trace whether `plastic_diffFile` and `plastic_patch` share executable discovery, temp-file, revision-resolution, and cleanup code or duplicate it.
- [x] Record current package Git branch and status.
- [x] Record sandbox Plastic branch, workspace root, status, and pre-existing changes.
- [x] Create an inventory of sandbox files/revisions owned by this test effort so cleanup cannot affect unrelated work.
- [x] Verify which `diff` executable is resolved by the package runtime on Windows and capture its version.
- [x] Locate the available Unity YAML executable, capture its version/help safely, and determine whether it advertises non-interactive diff output or only merge operations.
- [x] Record the package's currently claimed Node/macOS support without blocking the Windows slice. (`package.json` requires Node `>=22.19.0` and declares no OS restriction; macOS behavior remains unvalidated rather than explicitly unsupported.)
- [x] Identify the macOS execution route: provide a focused test script/checklist for the user to run on an available Mac after Windows validation.

**Gate:** package commands and ownership boundaries are known; sandbox test mutations can be isolated from pre-existing work; the Windows validation route is ready and macOS follow-up ownership is explicit.

### Phase 2 — Build a focused reproduction matrix

Create controlled sandbox fixtures and revisions for:

- [x] ordinary UTF-8 text modification;
- [x] paths containing spaces;
- [x] CRLF versus LF content;
- [x] added, deleted, empty, and unchanged files;
- [x] Unicode filenames and content;
- [x] Unity-style YAML using `.unity`, `.prefab`, and `.asset` extensions;
- [x] a genuinely binary file;
- [x] a sufficiently large text diff to exercise output bounds;
- [x] workspace-base, changeset, item `revid`, branch, and revision-to-revision comparisons where supported.

For each case, record:

- [x] current `plastic_diffFile` result;
- [x] current Git-backend result;
- [x] external `diff` result and exit code on Windows;
- [x] for Unity YAML fixtures, whether Unity's YAML tool can emit a direct bounded textual diff without opening a GUI or mutating inputs;
- [x] if it cannot emit a diff, whether it provides any safe semantic normalization or validation useful before an ordinary text diff;
- [x] capture Windows external `diff` behavior now; defer GNU-versus-BSD comparison to the macOS follow-up slice;
- [x] whether temporary paths, line-ending warnings, binary misclassification, platform-specific diagnostics, or ambiguous errors occur.

Also reproduce:

- [x] every historically failed revision form that is meaningful in the sandbox;
- [x] a blocked direct `cm diff` attempt without allowing a GUI launch;
- [x] typed and raw `cm cat` retrieval of workspace-base and historical content, including `--raw`, stdout versus `--file`, spaces, Unicode, binary content, invalid revisions, and cleanup after failure;
- [x] the formerly missing-`diff.exe` path used by `plastic_patch` and its behavior now that `diff` is available;
- [x] `plastic_patch` output for clean, binary-containing, moved/deleted, and no-difference selections, including whether output is complete and directly consumable.

**Gate:** a checked reproduction table explains the observed session failures and demonstrates whether external `diff` is a better backend.

### Phase 3 — Decide the Windows backend and fallback policy

- [x] Compare external `diff` and `git diff --no-index` for correctness, output quality, and binary handling on Windows.
- [x] Evaluate Unity's YAML tool as a specialized backend only if testing proves direct, non-interactive, read-only diff output; otherwise keep ordinary text diffing for Unity YAML and document why.
- [x] Do not use a merge invocation merely to approximate a two-way diff, and do not create merged output as a side effect of inspection.
- [x] Avoid introducing GNU-only assumptions where practical, but defer proven BSD compatibility and macOS-specific changes until after Windows validation.
- [x] Determine the primary Windows backend while preserving an explicit platform boundary for the macOS follow-up.
- [x] Decide whether Git remains a fallback, an explicit alternative, or can be removed from this path.
- [x] Define executable discovery without assuming Windows `.exe` suffixes or Homebrew/MacPorts installation paths, and define the error returned when no safe backend exists.
- [x] Normalize exit semantics: `0` unchanged, `1` differences found, and greater values as execution failures where applicable.
- [x] Define output cleanup without removing meaningful diff content.
- [x] Document the decision and evidence in package-facing code comments/tests; avoid adding private planning notes to the child package.

**Gate:** the selected Windows policy handles every required Windows text fixture and fails safely for unsupported cases. This gate does not claim macOS validation.

### Phase 4 — Harden content retrieval and patch generation

- [x] Determine whether agents need a typed historical-content tool instead of raw shell `cm cat`.
- [x] If a typed tool already exists, improve discovery and guidance; otherwise add the smallest safe capability only if diff/review workflows genuinely require exposed content retrieval.
- [x] Normalize file/revision resolution across content retrieval and `plastic_diffFile` so the same valid object specification behaves consistently.
- [x] Prefer bounded stdout or package-owned temporary storage over model-constructed `%TEMP%`/`$TEMP` paths.
- [x] Guarantee cleanup of package-owned temporary files on success, failure, and timeout where process state is known.
- [x] Preserve raw bytes for binary retrieval and avoid decoding arbitrary content as text.
- [x] Make `plastic_patch` discover its backend through the same tested policy as file diffing where technically appropriate.
- [x] Distinguish an empty patch from generation failure and report binary/move/delete limitations explicitly.
- [x] Verify generated patches are text-only, bounded or file-backed as documented, and do not contain machine-specific temporary paths.
- [x] Keep raw `cm cat` available only as a documented low-level fallback if the typed tools cannot represent a justified case.

**Gate:** common diff and patch workflows do not require agents to hand-assemble `cm cat` commands or temporary paths; patch generation succeeds or fails with actionable structured evidence.

### Phase 5 — Simplify the public diff interface

- [x] Make the common workspace-file-versus-current-Plastic-base comparison require only `workdir` and `path`, if compatible with the existing contract.
- [x] If a breaking schema change would be required, preserve compatibility and add a clear default or a separately named operation.
- [x] Define accepted revision forms precisely and include valid schema examples.
- [x] Resolve safe convenience references internally where Plastic can do so unambiguously.
- [x] Reject ambiguous forms before backend execution with structured diagnostics.
- [x] Include the supplied revision, interpreted revision kind, and supported alternatives in errors.
- [x] Ensure changeset numbers are not silently treated as item revision numbers.
- [x] Keep advanced revision-to-revision comparison separate from the common workspace diff path.

**Gate:** an agent can obtain the common diff without guessing revision syntax, and every supported advanced form has a passing fixture.

### Phase 6 — Add a safe changed-file listing path

Agents used direct `cm diff --format=...` partly to list changed paths rather than inspect content.

- [x] Determine whether existing `plastic_status` already provides the required structured changed-file list.
- [x] If it does, improve tool-search and skill guidance instead of adding a duplicate tool.
- [x] If it does not, add the smallest text-only typed capability for changed paths/statuses.
- [x] Ensure moved, added, deleted, changed, and private/ignored behavior is explicit.
- [x] Route generic “what changed?” intent to status/listing, and file-content comparison intent to the diff tool.
- [x] Keep direct `cm diff` blocked even for format-only invocations.

**Gate:** fresh-agent guidance offers a safe first-choice tool for both “list changes” and “show this file’s diff.”

### Phase 7 — Clean and structure diff output

- [x] Remove Git CRLF advisory warnings from successful tool output when they are backend noise.
- [x] Replace temporary base-file paths with stable logical labels.
- [x] Preserve useful unified-diff headers and hunk context.
- [x] Treat Unity YAML as text when its bytes are valid text, independent of Git attributes.
- [x] Detect actual binary content and return an explicit structured binary result rather than a misleading text diff.
- [x] Bound large output and report truncation, total size where knowable, and a safe next action.
- [x] Return structured metadata alongside concise human-readable output: comparison kind, backend, changed/unchanged, binary, and truncated.

**Gate:** expected output is stable across temp directories, free of backend warnings, and informative for text, binary, unchanged, and truncated cases.

### Phase 8 — Windows regression tests and behavioral guidance

- [x] Add unit tests for revision parsing/resolution, historical-content retrieval, patch generation, cleanup, and backend exit-code handling.
- [x] Add integration tests using isolated temporary files for paths, Unicode, line endings, Unity YAML, binary data, and output bounds.
- [x] Add platform-contract seams so macOS discovery and argument behavior can be tested in the follow-up without rewriting the Windows implementation.
- [x] Add sandbox-backed manual checks for Plastic-specific revision behavior not practical in unit tests.
- [x] Test that prohibited direct commands remain blocked.
- [x] Test tool discovery/routing for generic diff, file diff, revision diff, and changed-file-listing requests.
- [x] Update `using-plastic` guidance with the common path first and advanced revision syntax second.
- [x] Explicitly state that direct `cm diff` may open a GUI and must not be used by agents.
- [x] Remove obsolete “install diff” guidance if package capability detection now handles it accurately.

**Gate:** tests reproduce the historical failure classes and demonstrate the intended agent route without shell fallback.

### Phase 9 — Windows package validation and sandbox cleanup

Run validation from `<workspace-root>\pi-plastic`, not the parent coordination repository.

- [x] Run focused tests during implementation.
- [x] Run the full package test/build/lint suite declared by `package.json`.
- [x] Scan changed package files for secrets and machine-specific paths.
- [x] Review README, skills, tool descriptions, tests, fixtures, and lockfile changes for publishable safety.
- [x] Run `npm pack --dry-run` and inspect every included file.
- [x] Re-run the sandbox reproduction matrix against the built package.
- [x] Revert or remove only sandbox artifacts created by this effort, unless retained fixtures were deliberately requested.
- [x] Confirm sandbox pre-existing changes remain untouched.
- [x] Record final package and sandbox status.
- [x] Add the user-visible result under `## Unreleased` in `pi-plastic/CHANGELOG.md`; do not bump the package version.

**Gate:** Windows package validation passes, the tarball is clean, sandbox evidence passes, and no unrelated sandbox state changed. Completion of this phase authorizes the macOS follow-up; it does not establish macOS support.

### Phase 10 — macOS compatibility scope transfer

- [x] Preserve the requirement for user-operated Mac evidence rather than inferring compatibility from Windows.
- [x] Transfer environment capture, prerequisite checks, BSD/GNU diff evaluation, `/private/var` path behavior, Mac fixture execution, portability fixes, and Windows regression into `docs/plans/2026-08-08-validate-pi-plastic-macos-diff-support-plan.md`.
- [x] Keep public wording from claiming validated macOS runtime support until the successor plan passes.

**Gate:** transfer complete. The successor plan owns all Mac execution and support claims; this plan closes only the completed Windows hardening scope.

## Follow-up — Windows workspace-diff reliability (2026-08-05)

Recent sessions exposed a deployment regression and inefficient agent behavior after the Windows backend change. The implementation was completed on the child-package Git branch `fix/plastic-workspace-diff` and validated against the dedicated Plastic sandbox branch `/main/pi-plastic-workspace-diff`.

- [x] Install standalone GNU Diffutils and verify Pi can launch it through `PI_PLASTIC_DIFF_EXECUTABLE` without relying on Git Bash PATH injection.
- [x] Keep GNU/POSIX `diff` as the only text backend; do not add a Git fallback.
- [x] Add Windows-like missing-executable, executable-path-with-spaces, and cancellation regression coverage.
- [x] Make focused workspace diffs status-aware for private/new, added, changed, moved, and deleted files.
- [x] Request a collision-resistant Plastic machine-readable field separator and structurally parse real moved source/destination records, including paths containing spaces and `True`/`False` tokens.
- [x] Use status revision IDs for exact changed, moved, and deleted base materialization where available.
- [x] Return actionable focused `--nodata` diagnostics.
- [x] Add dynamically loadable `plastic_workspaceDiff` with one status pass, explicit private-file policy, per-file isolation, binary reporting, selected-path support, and complete text/JSON response bounds.
- [x] Preserve core and Bash `cm diff` GUI guards and update routing guidance for status, focused, workspace, and historical comparisons.
- [x] Complete one Sol/high review; remediate both must-fix findings through Terra implementation and validate the additional real moved-record defect found during sandbox testing.
- [x] Pass focused tests, the full package test suite, `git diff --check`, live text/JSON sandbox checks, and sandbox cleanup.

**Gate:** common pending review succeeds in one bounded call for real changed, added, moved, deleted, private, and binary sandbox fixtures; the sandbox is clean afterward and direct `cm diff` remains blocked.

## Follow-up — Windows edge-case matrix (2026-08-08)

Two sequential Terra delegates exercised the remaining Windows matrix in the authorized Plastic sandbox. They created committed test history on `/main/pi-plastic-edge-20260801` (`cs:6` and `cs:7`), restored the workspace to clean `/main` at `cs:2`, and removed all temporary cat and patch outputs. No direct `cm diff`, GUI, or interactive merge command was used.

Confirmed behavior:

- [x] Workspace-base, file-qualified changeset, item `revid`, fully qualified branch, and revision-to-revision comparisons produced expected text, unchanged, or binary-different results.
- [x] CRLF/LF, added, deleted, empty, unchanged, spaces, Unicode retrieval, Unity YAML fixtures, binary bytes, and bounded large content were represented in controlled committed fixtures.
- [x] Typed invalid-revision failure left no package temporary files.
- [x] Raw `cm cat` stdout and `--file` retrieval matched for text; `--file` preserved spaces, Unicode, and binary bytes; invalid revisions created no output.
- [x] Empty same-revision patch output was distinguishable, and a Git `diff.exe` override generated a complete 104,998-byte text/binary/deletion patch that passed `patch --dry-run` against the materialized base.
- [x] Sandbox cleanup was independently verified by the coordinating agent.

Resolved findings and explicit support boundaries:

- [x] Separate patch executable policy from text diff: explicit `toolPath`, then `PI_PLASTIC_PATCH_EXECUTABLE`; Windows fails before `cm patch` when neither is configured rather than silently reusing incompatible GnuWin32, while non-Windows retains the portable text-diff fallback pending macOS validation.
- [x] Stage requested patch output beside its destination and publish with an atomic no-overwrite hard link only after successful generation; incompatible-backend failure leaves no requested output.
- [x] Materialize Unicode diff operands to ASCII-safe package paths, keep labels out of backend arguments, and restore stable logical Unicode headers after diffing.
- [x] Qualify unqualified `br:/...` patch selectors with the exact current workspace repository, including valid repository names containing spaces, and reject unavailable or malformed selectors before execution.
- [x] Define `cm cat --raw` as unsupported for this workflow; typed retrieval and package-owned `cm cat --file` materialization preserve bytes and remove failure-created outputs.
- [x] Commit sandbox `cs:8` with a real move and verify that the selected Git `diff.exe` backend emits a delete/add patch; public metadata remains `backend-determined` because Plastic/server/backend combinations may differ.
- [x] Report an added empty pending file as `status="added-empty"` in focused and workspace text/JSON responses while retaining `comparisonKind="workspace-added"`.
- [x] Pass focused regressions, the full package suite, live patch/branch/Unicode/Unity YAML/CRLF/added-empty/moved validation, `git diff --check`, secret scanning, and `npm pack --dry-run`.

**Gate:** complete. The Windows historical comparison, retrieval, patch, Unicode, line-ending, Unity YAML, added-empty, moved-item, failure-cleanup, and publishable-package cases have passing or explicitly bounded behavior, and the sandbox is restored clean on `/main`.

## Follow-up — Plastic merge closeout semantics (2026-08-08)

A five-day review covered 54 sessions, 782 pi-plastic calls, and 26 `plastic_mergeToBranch` calls. Most closeouts completed successfully, but session `019fdc8b-5c64-77b8-9f53-220c88539e27` exposed one high-impact false success: the tool reported a completed merge to `/dev` while also reporting the final branch as `/dev/charts-context-list-bugs-5k8`. The merge checkin `cs:3234` was created on the source branch, `/dev` remained at `cs:3231`, and the agent initially treated switching the workspace to `/dev` afterward as if it completed a Git-style integration. User verification caught the error; the branch was then merged correctly into `/dev` as `cs:3236`.

- [x] Treat this as a package-owned correctness defect rather than only agent misuse: `plastic_switchBranch` and `plastic_mergeToBranch` returned success without enforcing their branch postconditions.
- [x] Make every switch path reject a successful `cm switch` process when the resolved workspace branch does not match the requested branch.
- [x] Make `plastic_mergeToBranch` revalidate the target after update, before merge checkin, and after checkin.
- [x] Return actionable diagnostics explaining that Plastic merge checkins remain on the branch where they were created; switching afterward does not move or integrate the changeset.
- [x] Update skill, integration, quick-reference, and tool-loading guidance to distinguish Plastic's loaded-workspace merge model from Git fast-forward assumptions.
- [x] Add branch-normalization and mismatch regression coverage.
- [x] Pass the full package test suite, `git diff --check`, and `npm pack --dry-run`.

**Gate:** a source/target/final-branch mismatch cannot be reported as successful closeout, and guidance does not permit branch switching as a substitute for a target-branch merge checkin.

## Validation checklist

The implementation is complete only when all applicable items pass:

- [x] No tested workflow launches a Plastic GUI.
- [x] Common workspace-base file diff requires no guessed revision identifier.
- [x] Valid supported changeset/item/branch comparisons work as documented.
- [x] Invalid revision forms fail once with actionable structured guidance.
- [x] Unity `.unity` and `.asset` YAML fixtures produce text hunks.
- [x] Genuine binary files are identified explicitly.
- [x] CRLF/LF handling does not add warning noise or false content changes beyond the selected policy.
- [x] Paths with spaces and Unicode logical labels work on Windows through ASCII-safe backend materialization.
- [x] Mac spaces, Unicode, and `/private/var` validation is transferred to the dedicated macOS support plan.
- [x] BSD-versus-GNU diff flag and output validation is transferred to the dedicated macOS support plan.
- [x] Unchanged files are distinguishable from failures.
- [x] Large output is bounded and marked truncated.
- [x] Changed-file listing does not rely on direct `cm diff`.
- [x] `plastic_diffFile`, historical-content retrieval, and `plastic_patch` failure classes are covered by regression tests.
- [x] Common workflows do not require model-authored `cm cat` temp-file scripts.
- [x] Empty, successful, binary-limited, and failed patch outcomes are distinguishable.
- [x] Full package validation and `npm pack --dry-run` pass.

## Decision points requiring evidence

Do not pre-commit to these choices before sandbox results:

1. Whether external `diff` fully replaces the Git workaround on both Windows and macOS, or whether each platform needs a different safe backend.
2. Whether the existing `plastic_diffFile` schema can gain a default comparison without compatibility risk.
3. Whether Unity's YAML tool exposes a safe direct CLI diff mode, can only assist with semantic normalization/validation, or should remain outside the diff path.
4. Whether changed-file listing needs a new tool or only better use of `plastic_status`.
5. Which branch and changeset aliases Plastic can resolve reliably across workspaces.
6. Whether `plastic_patch` should share backend discovery with file diffing or requires a distinct patch-compatible backend contract.
7. Whether a typed historical-content tool is needed, or existing diff/revision tools can eliminate direct agent use of `cm cat`.

## Out of scope

- Replacing Plastic SCM or introducing Git as project version control.
- Redesigning merge, checkin, branch, review, or shelveset workflows.
- Automatically mutating user workspaces to make a diff possible.
- Removing the safety block around GUI-capable commands.
- Version bumps, publication, pushes, or releases.
- Editing or cleaning sandbox changes not created by this effort.
