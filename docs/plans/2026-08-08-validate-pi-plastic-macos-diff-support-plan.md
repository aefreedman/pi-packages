---
title: "Validate pi-plastic macOS Diff and Patch Support — Implementation Plan"
status: "complete"
packages:
  - "pi-plastic"
tags:
  - "validation"
  - "macos"
  - "plastic-scm"
---
# Validate pi-plastic macOS Diff and Patch Support — Implementation Plan

## Status

Complete. The macOS implementation and validation run completed on 2026-08-08, including the Plastic-backed fixture matrix, evidence-driven fixes, full Mac package tests, and package inspection. The final Windows regression passed on 2026-08-09 against package commit `a209ac7`, closing the cross-platform gate.

## Scope and repositories

Package repository on the Mac:

- A user-selected checkout of `pi-plastic`, initially pinned to the exact commit or branch under validation.

Authorized Plastic test workspace:

- A dedicated Mac workspace for the `plastic-tool-sandbox` repository, using a test-owned child branch beneath `/main`.

Windows regression repository:

- `<workspace-root>\pi-plastic`

Do not run the Mac validation against a production Unity project or a workspace with unrelated pending changes. Do not copy private Mac paths, account names, repository selectors, source content, or credentials into publishable package fixtures.

## Objective

Prove that `plastic_diffFile`, `plastic_workspaceDiff`, `plastic_diffRevisions`, and `plastic_patch` behave safely and predictably on supported macOS hardware and filesystems. Identify whether the system BSD `diff` is sufficient for text and Plastic patch workflows or whether a separately installed GNU `gdiff` backend is required. Implement only compatibility changes justified by observed Mac evidence, then rerun Windows regressions.

## Safety constraints

- Never run `cm diff`; it may open a GUI.
- Never launch interactive merge or diff tools during validation.
- Use typed `plastic_*` operations for normal checks and safe shell commands only for environment identification or a documented fallback.
- Do not install Homebrew, GNU Diffutils, Plastic, Node, or other software without explicit user authorization.
- Do not modify shell startup files, global PATH, Plastic user configuration, or system symlinks as part of routine validation.
- Use temporary environment variables or an explicit one-call `toolPath` while comparing backends.
- Create a dedicated Plastic branch and inventory every test-owned path before mutation.
- Preserve exact initial Mac workspace branch/status and restore a clean final state.
- Treat timeout, cancellation, missing output, or malformed result as failure; do not retry unchanged launches without a new hypothesis.

## Phase 1 — Establish the Mac and package baseline

- [ ] Record `sw_vers`, `uname -m`, shell, and filesystem type for the package checkout and temporary directory.
- [ ] Record Node and npm versions; verify Node satisfies `package.json` (`>=22.19.0`).
- [ ] Confirm the package checkout has `package.json`, record Git branch/commit/status, and avoid `main` for any implementation changes.
- [ ] Install package dependencies from the child repository root using the existing lockfile/package policy; do not regenerate unrelated dependency state.
- [ ] Record Plastic CLI version and confirm authentication without printing tokens or private configuration.
- [ ] Create or select a dedicated Mac Plastic sandbox workspace and record workspace root, branch, selector identity in redacted form, and pending status.
- [ ] Stop if the workspace contains pre-existing pending or merge state that is not owned by this validation.
- [ ] Create a test-owned child branch such as `/main/pi-plastic-macos-validation-<date>`; never test mutations directly on `/main`.

**Gate:** exact package, runtime, filesystem, Plastic CLI, workspace, and branch identities are known; no unrelated state is at risk.

## Phase 2 — Audit diff and patch executable prerequisites

### Built-in tool checks

- [ ] Run `command -v diff` and record the resolved executable without assuming `/usr/bin/diff`.
- [ ] Identify BSD versus GNU behavior using bounded, non-mutating commands supported by the installed tool, such as `diff -v`, `diff --version`, and a two-file exit-code probe; tolerate unsupported version flags and record diagnostics.
- [ ] Record behavior for `diff -u`, recursive directory comparison, `-r`, `-a`, `-N`, and `--binary` using temporary files/directories.
- [ ] Confirm exit semantics: `0` unchanged, `1` differences, and greater values execution errors.
- [ ] Record `command -v git`, `git --version`, and Xcode Command Line Tools availability with `xcode-select -p` when relevant; do not assume Git provides a standalone executable compatible with Plastic's `--tool` contract.

### Optional GNU Diffutils checks

- [ ] Run `command -v gdiff`; if found, record its path and version.
- [ ] If Homebrew is present, inspect `brew --prefix diffutils` or `brew list --versions diffutils` without installing or upgrading anything.
- [ ] Recognize common locations only as diagnostics—Apple Silicon often uses `/opt/homebrew/bin/gdiff`, while Intel Homebrew often uses `/usr/local/bin/gdiff`; runtime selection must use resolved paths rather than architecture guesses.
- [ ] If GNU Diffutils is absent and BSD `diff` fails a required package or `cm patch` case, prepare an explicit installation request with the exact reason and expected command (normally `brew install diffutils`).
- [ ] Install GNU Diffutils only after user approval, then record package version and resolved `gdiff` path.
- [ ] Use temporary environment configuration for testing: `PI_PLASTIC_DIFF_EXECUTABLE=<resolved text diff>` and `PI_PLASTIC_PATCH_EXECUTABLE=<verified patch-capable executable>`; do not persist these in shell profiles during the validation run.

### Capability decision

- [ ] Determine whether BSD `diff` is valid for package text diffs.
- [ ] Determine whether BSD `diff` accepts the directory/flag contract that Plastic `cm patch` actually supplies.
- [ ] If patch behavior differs, keep text and patch executable policies separate and select `gdiff` only where evidence requires it.
- [ ] Verify executable paths containing spaces and executable permission/quarantine failures produce actionable errors.

**Gate:** every backend used in later phases is identified, executable, non-GUI, and proven against the required argument/exit contract. Missing prerequisites have explicit user-approved installation or deferral decisions.

## Phase 3 — Run filesystem-only backend contract tests

Use package-owned temporary directories under the actual macOS temp root, commonly resolving through `/var` to `/private/var`.

- [ ] Run focused package tests for executable discovery, spawn lifecycle, cancellation, output bounds, and cleanup.
- [ ] Exercise unchanged and changed UTF-8 text.
- [ ] Exercise paths and logical labels containing spaces, composed/decomposed Unicode, and non-ASCII content.
- [ ] Exercise LF, CRLF, and line-ending-only differences; record warnings and selected normalization behavior.
- [ ] Exercise empty, added-like, deleted-like, and large files.
- [ ] Exercise `.unity`, `.prefab`, and `.asset` YAML as text.
- [ ] Exercise NUL-containing and invalid-UTF-8 binary data.
- [ ] Verify stable logical headers do not expose package temporary paths.
- [ ] Verify output truncation metadata and exact response bounds.
- [ ] Verify package-owned temporary files are removed after success, failure, timeout, and cancellation where process completion is known.
- [ ] Verify ASCII staging policy works when the system temp root includes `/private/var` and when caller paths contain Unicode.

**Gate:** the text backend contract passes without GUI behavior, warning noise, path leaks, or cleanup defects.

## Phase 4 — Validate macOS publication and filesystem semantics

- [ ] Verify `fs.link` atomic no-overwrite patch publication on the active Mac filesystem, normally APFS.
- [ ] Verify publication succeeds when staging and destination share a filesystem.
- [ ] Verify an existing destination is rejected before generation.
- [ ] Verify a destination created during the publication race is not overwritten.
- [ ] Verify missing/unwritable parent directories fail actionably and leave no staging directory.
- [ ] Verify failed, timed-out, and zero-byte backend outcomes cannot publish a requested output.
- [ ] Verify paths with spaces, Unicode, and long-but-supported names.
- [ ] If cross-device publication is a supported use case, define and test an atomic-safe alternative; otherwise reject it explicitly rather than silently copying.

**Gate:** requested patch outputs are transactional and no-overwrite on the tested macOS filesystem.

## Phase 5 — Build the Plastic-backed Mac fixture matrix

- [ ] Create an inventory under a test-owned directory and commit a baseline changeset on the dedicated branch.
- [ ] Add revisions for ordinary text, spaces, Unicode, LF/CRLF, empty, Unity YAML, binary, large content, deletion, and a real move.
- [ ] Record exact changeset and item revision identifiers without placing private repository selectors in package tests.
- [ ] Exercise workspace-base `plastic_diffFile` for changed, added, empty-added, moved, deleted, private, unchanged, Unity YAML, and binary cases.
- [ ] Exercise `plastic_workspaceDiff` with selected paths and one explicitly bounded whole-workspace review.
- [ ] Exercise file-qualified changeset, item `revid`, branch, and revision-to-revision comparisons.
- [ ] Exercise invalid revisions and confirm package-owned `cm cat --file` cleanup.
- [ ] Confirm `cm cat --raw` remains outside the supported workflow.
- [ ] Confirm direct `cm diff` remains blocked without launching a GUI.

**Gate:** typed diff workflows match documented Windows semantics for all applicable Plastic-backed fixtures.

## Phase 6 — Validate `plastic_patch` on Mac

- [ ] Generate an unchanged/empty patch and distinguish it from failure.
- [ ] Generate changed text and Unity YAML patches.
- [ ] Generate binary-containing, deleted, and moved-item patches and record backend limitations.
- [ ] Exercise `clean=true` and `integration=true` with an exact branch selector.
- [ ] Verify unqualified branch qualification uses the exact current workspace repository without leaking it into publishable fixtures.
- [ ] Test omitted-output bounded response and explicit file-backed output.
- [ ] Validate a generated text patch with a non-destructive dry-run application where the platform tooling supports it.
- [ ] Compare BSD `diff` and `gdiff` results only when both are available; record why one is selected for the public Mac contract.
- [ ] Confirm `PI_PLASTIC_PATCH_EXECUTABLE` remains independent from `PI_PLASTIC_DIFF_EXECUTABLE` when their capability requirements differ.

**Gate:** Mac patch generation is complete, distinguishable, transactional, and backed by a documented non-GUI executable policy.

## Phase 7 — Implement evidence-driven compatibility fixes

- [ ] Classify each failure as package defect, missing prerequisite, unsupported backend, Plastic CLI difference, filesystem difference, or test-environment issue.
- [ ] Implement only package-owned defects on a non-main Git branch.
- [ ] Add a regression test for every accepted platform difference or failure.
- [ ] Avoid hardcoded `/opt/homebrew`, `/usr/local`, `/usr/bin`, or `/private/var` assumptions in runtime code.
- [ ] Preserve Windows patch/text backend separation and existing output semantics.
- [ ] Update README, skill routing, troubleshooting, executable guidance, and `## Unreleased` without a version bump.
- [ ] If no code change is required, document the tested prerequisite matrix and supported configuration without manufacturing a change.

**Gate:** every observed failure has an implemented fix, explicit prerequisite, supported limitation, or documented deferral.

## Phase 8 — Cross-platform regression and closeout

### Mac rerun

- [ ] Run focused tests and full `npm test` from the Mac package root.
- [ ] Rerun the complete Mac fixture checklist against the final code and selected executables.
- [ ] Run `git diff --check`, sensitive-data scanning, and `npm pack --dry-run`; inspect every packed file.
- [ ] Confirm no Mac paths, usernames, repository selectors, credentials, or private source content are publishable.
- [ ] Restore the Mac Plastic workspace to its original branch or agreed final test branch and confirm clean status.

### Windows regression

- [x] Run focused platform-contract and changed-path tests on Windows.
- [x] Run full `npm test`, `git diff --check`, and `npm pack --dry-run` from `<workspace-root>\pi-plastic`.
- [x] Re-run representative Windows text, Unicode, added-empty, failed-output cleanup, and patch cases.
- [x] Confirm the Windows Plastic sandbox remains clean and unrelated state is untouched.

### Completion record

- [x] Record exact Mac hardware architecture, macOS, Node, Plastic CLI, filesystem, text backend, and patch backend versions in this workspace plan.
- [x] State the validated Mac support boundary in public package documentation.
- [x] Mark this plan complete only after both the final Mac run and Windows regression pass.

**Gate:** Mac and Windows validation pass against the same documented public behavior, with intentional platform-specific executable metadata called out explicitly.

## Validation checklist

- [x] Prerequisite checks do not install or persist configuration without explicit authorization.
- [x] BSD-versus-GNU backend identity and capability are proven rather than inferred.
- [x] Text diff and Plastic patch executable requirements are evaluated separately.
- [x] `/private/var` temporary paths, spaces, and Unicode work without leaking physical paths.
- [x] LF/CRLF handling has no backend warning noise beyond documented policy.
- [x] Unity YAML remains text and genuine binary data remains explicit.
- [x] Historical materialization and failure cleanup pass.
- [x] Added-empty, unchanged, changed, binary, truncated, empty patch, successful patch, and failed patch outcomes remain distinguishable.
- [x] Atomic no-overwrite patch publication works on the tested Mac filesystem.
- [x] No tested operation launches a GUI.
- [x] Mac package tests and sandbox matrix pass.
- [x] Windows regression tests and sandbox checks pass afterward.
- [x] Packed contents are public and free of sensitive machine data.

## 2026-08-08 validation record

### Tested environment

- Apple Silicon (`arm64`), macOS 26.3, APFS for both package and temporary storage.
- Node 26.7.0 and npm 11.19.0; the package requires Node `>=22.19.0`.
- Plastic CLI 11.0.16.10275.
- Package Git branch: `validate/macos-diff-support` (not `main`).
- Dedicated clean Plastic branch: `/main/pi-plastic-macos-validation-2026-08-08`; fixture baseline and revisions were committed through changeset 12, and the workspace was left clean on that branch.
- PATH-resolved `/opt/homebrew/bin/diff`: GNU Diffutils 3.12. Apple BSD `/usr/bin/diff` was tested separately. No software was installed and no persistent configuration was changed.

### Completed evidence

- Apple BSD `diff` passed package text-only diff workflows, including unchanged/changed exits and recursive comparisons, but rejected Plastic 11's `cm patch` `--binary` contract. GNU Diffutils 3.12 passed both typed text diffs and Plastic patch generation. Text and patch executable guidance is therefore intentionally separate.
- The controlled Plastic matrix covered changed, space/Unicode, CRLF, unchanged, added-empty, moved, deleted, private, Unity YAML, binary, large/truncated, historical, selected/all-workspace, invalid-revision cleanup, and the direct-diff guard.
- Patch validation covered empty and changed results, explicit transactional output, GNU patch dry-run, binary/deletion/move output, and standalone exact-branch `clean=true` plus `integration=true`. On this Plastic version moves were represented as delete/add records.
- APFS tests passed atomic hard-link publication, no-overwrite races, missing-parent preflight, Unicode/space paths, zero-byte rejection for requested output, and staging cleanup. Diagnostics now redact lexical and canonical macOS temporary paths.
- Evidence-driven package changes add the BSD `--binary` diagnostic, reject ambiguous zero-byte requested patch files, add filesystem regressions, and update README, skill routing/references, troubleshooting, and `## Unreleased` without a version bump.
- Final Mac `npm test`, focused tests, `git diff --check`, and inspected `npm pack --dry-run` passed. No GUI diff command was launched, and the Plastic sandbox was left clean.
- One Sol/high review was completed. Must-fix documentation consistency and canonical temporary-path redaction findings were implemented by Terra/high and the focused test plus full `npm test` passed afterward.

### Windows regression closeout

- Windows 11, Node 24.13.0, npm 11.6.2, and Plastic CLI 11.0.16.10330 validated package commit `a209ac7`.
- Focused patch, process-lifecycle, diff-workflow, and workspace-diff tests passed, followed by the full `npm test`, `git diff --check`, and inspected `npm pack --dry-run` (29 files, 85.6 kB packed).
- The controlled Plastic sandbox rerun passed representative changed text, Unicode text, added-empty, bounded selected workspace diff, failed patch-output cleanup, and successful file-backed patch generation with Git's `diff.exe` as the independently configured Windows text and patch backend.
- The sandbox was restored clean to `/main` at changeset 2. No GUI diff command ran, no test fixture was checked in, and unrelated state was not touched.

### Remaining non-blocking deferrals

- Plastic CLI 11.0.16.10330 rendered the pending Unicode filename with replacement characters in whole-workspace status output on this Windows host. Focused `plastic_diffFile` Unicode comparison passed with the requested logical path and content intact, while a mixed selected `plastic_workspaceDiff` batch did not retain the Unicode status record. This pre-existing CLI/status-encoding limitation did not regress the focused Unicode or ASCII selected-workspace contracts validated here, but Unicode batch selection remains unclaimed pending a separate encoding fix.
- `gdiff` was absent, but GNU Diffutils 3.12 was available as the PATH-resolved `diff`; runtime selection is capability-based rather than filename- or architecture-based.
- A two-spec child-branch-to-`/main` patch request was rejected by this Plastic CLI even though the branch existed. Standalone exact-branch `clean=true` and `integration=true` succeeded. Two-spec patch behavior remains unsupported/documented rather than blocking the validated standalone workflow.
- The repository's generic `npm run test:live` assumes `/main` and therefore is not suitable on the required dedicated child branch; equivalent typed live matrix checks were run directly. This test-harness limitation is deferred rather than weakening the branch-safety requirement.

## Out of scope

- UnityYAMLMerge semantic merge support, tracked separately in `docs/plans/2026-08-08-feature-pi-plastic-unity-yaml-merge-support-plan.md`.
- Automatically installing Homebrew, GNU Diffutils, Plastic, Node, or Unity.
- Persistently editing user shell profiles or global Plastic configuration.
- Running validation against production repositories or unrelated pending work.
- Replacing Plastic SCM or using Git as project version control.
- Version bumps, publication, pushes, or releases.
