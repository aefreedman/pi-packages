---
title: "Simplify pi-plastic Patch Backend Discovery"
status: planned
packages:
  - pi-plastic
tags:
  - fix
  - usability
  - capability-discovery
---
# Simplify pi-plastic Patch Backend Discovery

## Purpose

Make pi-plastic work without mandatory executable environment-variable setup when the host already exposes a suitable diff implementation. Treat `PI_PLASTIC_DIFF_EXECUTABLE` and `PI_PLASTIC_PATCH_EXECUTABLE` as explicit overrides, discover and verify capabilities from normal executable resolution, and warn only when the requested patch capability is genuinely unavailable.

This is a workspace-level implementation plan. Package-facing changes belong in `pi-plastic`; this plan remains under `docs/plans/`. It does not authorize a version bump, release, publication, push, or unrelated Plastic workflow changes.

## Problem statement

The current Windows startup warning says that `plastic_patch` requires `PI_PLASTIC_PATCH_EXECUTABLE`. That warning exposes the immediate issue, but the underlying resolution policy is cross-platform and unnecessarily configuration-heavy. Users on Windows, macOS, and Linux may already have a suitable `diff` implementation and may use the same executable for both ordinary text diffs and Plastic patch generation.

The two operations still have different capability contracts:

- text diffs need the package's supported unified text-diff behavior;
- `cm patch` needs a non-GUI backend that accepts Plastic's patch invocation, including observed `--binary` and directory-operand behavior.

Those distinct contracts justify separate overrides, but not mandatory duplicate configuration. Git may provide a suitable executable, but pi-plastic must not acquire a hard runtime or package dependency on Git.

## Desired behavior

Resolution should follow capability-oriented precedence:

1. A per-call `plastic_patch.toolPath` remains the highest-priority patch override.
2. `PI_PLASTIC_PATCH_EXECUTABLE` remains the explicit patch-specific override.
3. `PI_PLASTIC_DIFF_EXECUTABLE` may be reused only when it is verified to satisfy the patch contract.
4. Bare `diff` on `PATH` may be used only when it is verified to satisfy the patch contract.
5. If no candidate satisfies the patch contract, keep text-diff tools available and emit one concise capability warning.

Git-specific discovery is not part of the implementation. A Git-provided `diff.exe` on Windows works naturally when exposed through `PATH` or an override, but pi-plastic will not invoke `git`, inspect Git installation directories, declare Git as a dependency, or hard-code vendor-specific paths. The same capability-oriented policy applies to GNU, BSD, package-manager-provided, and system `diff` implementations on every supported platform.

## Design constraints

- Environment variables are overrides, not installation requirements.
- Select executables by observed capability rather than filename, vendor, or installation location.
- Do not launch GUI diff tools.
- Keep process execution shell-independent and bounded.
- Do not print configured absolute paths in startup warnings.
- Do not run a mutating `cm patch` operation merely to probe a candidate.
- A launchable executable is not necessarily patch-capable; the probe must test the relevant argument contract safely.
- Cache successful and failed probes for the Pi process where appropriate so startup and tool calls do not repeatedly spawn diagnostics.
- Keep tool-time validation as authoritative fallback for headless sessions and changed runtime state.
- Apply one cross-platform precedence model while validating each supported platform's executable and argument behavior independently.
- Do not assume that `diff`, GNU Diffutils, BSD diff, or a Git-bundled executable has identical capabilities across Windows, macOS, and Linux.

## Phase 1 — Confirm the executable contracts

- [ ] Trace the current text-diff and patch executable resolvers in `pi-plastic/src/plastic-core.ts`, including startup warning registration and process-scoped deduplication.
- [ ] Document the exact arguments pi-plastic passes directly for text diffs and the arguments Plastic passes to the configured backend during `cm patch`.
- [ ] Define a non-mutating patch-capability probe that exercises the required `--binary` and directory-operand behavior with package-owned temporary fixtures.
- [ ] Verify probe exit-code semantics and cleanup on success, rejection, timeout, and process failure.
- [ ] Confirm that known unsuitable GnuWin32 behavior is rejected while the currently validated Git for Windows `diff.exe` behavior is accepted.
- [ ] Confirm that Apple BSD `/usr/bin/diff` remains valid for text-only operations but is rejected for patch generation when it does not support Plastic's observed `--binary` contract.
- [ ] Validate GNU Diffutils-compatible behavior on Linux and on macOS when supplied through a package manager or explicit override.
- [ ] Confirm bare `diff` resolution through the actual Pi process `PATH` on Windows, macOS, and Linux; do not add filesystem guessing to compensate for an absent PATH entry.

**Gate:** the implementation has one explicit, safe, testable patch-backend contract rather than vendor-name or path heuristics.

## Phase 2 — Implement capability-oriented resolution

- [ ] Refactor patch backend selection into one authoritative resolver shared by startup diagnostics and `plastic_patch` tool-time execution.
- [ ] Preserve precedence: `toolPath`, `PI_PLASTIC_PATCH_EXECUTABLE`, verified `PI_PLASTIC_DIFF_EXECUTABLE`, then verified bare `diff`.
- [ ] Treat an explicitly configured but invalid patch override as authoritative failure; do not silently bypass it with another candidate.
- [ ] Decide and test whether an invalid text-diff override should be skipped for patch discovery in favor of bare `diff`, while remaining an error for text-diff operations.
- [ ] Probe each implicit candidate before selecting it for `cm patch`.
- [ ] Add bounded process-level probe caching keyed by resolved candidate and relevant platform contract.
- [ ] Ensure cache behavior cannot convert timeout or malformed evidence into success.
- [ ] Keep a per-call `toolPath` independently validated and avoid persisting private paths in user-visible diagnostics.

**Gate:** a suitable `diff` already available through an override or `PATH` enables `plastic_patch` without requiring duplicate environment variables.

## Phase 3 — Improve startup and tool-time diagnostics

- [ ] Replace platform-specific “requires `PI_PLASTIC_PATCH_EXECUTABLE`” wording with cross-platform capability language: no verified patch-capable diff backend was found.
- [ ] Explain recovery in priority order: expose a compatible `diff` on `PATH`, set `PI_PLASTIC_PATCH_EXECUTABLE`, or pass one-call `toolPath`.
- [ ] Mention Git's `diff.exe` only as an example implementation, not as a requirement or dependency.
- [ ] Remain silent when an implicit candidate passes the patch probe.
- [ ] Warn once when an explicit patch override cannot launch or fails the contract, without exposing its path.
- [ ] Preserve actionable tool-time errors when startup UI notifications are unavailable or runtime state changes.
- [ ] Keep ordinary Plastic status and text-diff capabilities usable when patch generation is unavailable.

**Gate:** users see no warning when the capability exists and one concise, accurate warning when it does not.

## Phase 4 — Regression coverage

Add deterministic tests for:

- [ ] per-call `toolPath` precedence;
- [ ] explicit patch override precedence and fail-closed behavior;
- [ ] reuse of a patch-capable `PI_PLASTIC_DIFF_EXECUTABLE`;
- [ ] rejection of a text-capable but patch-incompatible executable;
- [ ] verified bare `diff` fallback on Windows, macOS, and Linux when the resolved implementation satisfies the patch contract;
- [ ] rejection of Apple BSD diff for patch generation while preserving it for supported text-only operations;
- [ ] no usable candidate and one-time warning behavior on each supported platform;
- [ ] warning path redaction;
- [ ] probe timeout, cancellation, malformed output, and cleanup;
- [ ] process-level probe caching and changed-candidate separation;
- [ ] no Git executable invocation or Git installation-path lookup;
- [ ] consistent override precedence across Windows, macOS, and Linux;
- [ ] preservation of macOS `--binary` diagnostics and platform-appropriate executable names;
- [ ] continued text-diff availability when patch capability is absent on any platform.

Where unit seams cannot prove a platform backend contract, use controlled Windows, macOS, and Linux evidence as available, plus package-owned temporary fixtures. Do not infer one platform's runtime behavior from another. Do not put machine-specific paths or private workspace identifiers into committed tests.

**Gate:** tests distinguish executable discovery, text-diff capability, and patch capability without relying on a developer's local Git installation.

## Phase 5 — Public guidance and package validation

- [ ] Update `pi-plastic/README.md`, `skills/using-plastic/SKILL.md`, relevant references, and tool descriptions to describe environment variables as overrides.
- [ ] Explain that both overrides may point to the same executable when it satisfies both contracts.
- [ ] State that Git for Windows is one common provider of a compatible `diff.exe`, while system or package-manager implementations may provide the capability elsewhere; none is required or discovered specially.
- [ ] Add the user-visible change under `## Unreleased` in `pi-plastic/CHANGELOG.md`; do not bump the version.
- [ ] Run focused tests and the full `npm test` suite from `pi-plastic/`.
- [ ] Run `git diff --check`, scan changed files for secrets and machine-specific paths, and inspect `npm pack --dry-run` contents.
- [ ] For every live platform or Plastic sandbox check, record and restore its pre-existing branch/status and remove only artifacts created by this work.

## Acceptance criteria

- [ ] On Windows, macOS, and Linux, a verified patch-capable bare `diff` enables `plastic_patch` without either environment variable.
- [ ] On every supported platform, a verified `PI_PLASTIC_DIFF_EXECUTABLE` can serve both text and patch operations without duplicate configuration.
- [ ] `PI_PLASTIC_PATCH_EXECUTABLE` and per-call `toolPath` remain available as explicit patch overrides.
- [ ] Known patch-incompatible diff implementations—including platform system tools that support only the text contract—are not passed to `cm patch` merely because they can produce text diffs.
- [ ] pi-plastic has no declared, invoked, or filesystem-layout dependency on Git.
- [ ] Startup warnings describe missing capability rather than a missing environment variable.
- [ ] Warnings remain bounded, deduplicated, public-safe, and do not block unrelated Plastic tools.
- [ ] Full package validation and dry-run package inspection pass.

## Risks and stop conditions

### A safe probe cannot reproduce Plastic's backend contract

Do not weaken selection to “the executable launches.” Keep the explicit patch override policy and revise the warning wording only. Record the unresolved contract and request controlled sandbox evidence before enabling implicit fallback.

### PATH discovery creates hidden vendor coupling

Bare executable resolution is acceptable; Git-specific commands, registry inspection, installation-directory scanning, and hard-coded paths are not. Stop and request a separate design decision before introducing any of those mechanisms.

### Startup probing becomes slow or noisy

Keep probes bounded and cached. If startup latency is material, defer implicit probing until capability use or perform only a cheap safe check at startup while preserving an accurate non-mandatory warning strategy.

### Explicit override behavior becomes surprising

An explicit patch override must not be silently ignored. If configured and invalid, report that configuration error directly rather than selecting a fallback behind the user's back.
