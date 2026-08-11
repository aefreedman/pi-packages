---
title: "Simplify Codecks 1Password Credential Provider Ownership"
status: "completed"
packages:
  - "pi-codecks"
  - "pi-onepassword"
tags:
  - "refactor"
  - "security"
  - "authentication"
---
# Simplify Codecks 1Password Credential Provider Ownership

## Decision

Move the Codecks-specific 1Password credential adapter from `pi-onepassword` into `pi-codecks` as a built-in, explicitly selected `onepassword` credential provider.

Keep the existing provider-neutral credential boundary in `pi-codecks`. Preserve the environment provider as the compatibility default. Retain the generic external-helper provider only if it remains useful as an intentional extension point for other credential managers or custom integrations.

The working Codecks authentication behavior is already validated: the corrected `op run --no-masking -- <fixed child>` path successfully resolved the configured credential and supported a normal Codecks read through `codecks_card_get`. A subsequent controlled live A/B/A experiment used the user's normal Pi startup path, local helper path, same credential configuration, same account, and same known-existing card retrieval while changing only the masking flag. Retrieval succeeded with `--no-masking`, failed when the flag was omitted, and succeeded again after restoration. This is strong causal evidence that the flag is required in the tested real configuration, not merely correlated with a broader set of fixes. The separate repository launcher did not work in that environment and contributed no evidence to this result.

This work is a simplification and ownership refactor, not a new authentication experiment. Preserve the causally verified masking behavior while removing cross-package setup and composition complexity.

This plan authorizes local implementation and deterministic validation in `pi-codecks` and `pi-onepassword`. It does not authorize publication, push, release, version changes, credential mutation, or additional live credential access. A new live check should be requested only if deterministic evidence cannot establish that the refactor preserved the already-proven path.

## Problem

The current implementation keeps the Codecks-specific adapter in `pi-onepassword` while `pi-codecks` owns the credential-provider protocol that consumes it. The packages have no manifest or runtime import dependency, but users who want the integration must still coordinate two packages and configure an absolute helper-module path.

That design creates operational complexity disproportionate to the adapter's purpose:

- users must install or locate two packages;
- `CODECKS_CREDENTIAL_HELPER_MODULE` must point across package boundaries;
- repository-only launchers resolve and validate sibling package paths;
- composition tests must build and install both packages together;
- documentation must explain protocol wiring before users can select 1Password;
- `pi-onepassword` carries Codecks-specific code that is irrelevant to its general package responsibilities.

The adapter exists to provide a credential to Codecks, so the simpler ownership boundary is for `pi-codecks` to contain the optional Codecks-specific 1Password provider.

## Goals

- Preserve the already-working Codecks authentication behavior and its security properties.
- Let a user configure `environment` or `onepassword` authentication through `pi-codecks` alone.
- Remove the helper-module path requirement for the built-in 1Password path.
- Remove Codecks-specific adapter, launcher, documentation, and composition responsibilities from `pi-onepassword`.
- Keep 1Password code lazy and inactive unless the user explicitly selects the provider.
- Keep credentials out of model-facing arguments, command arguments, public output, diagnostics, logs, fixtures, and tracked configuration.
- Preserve environment authentication without migration.
- Preserve fail-closed behavior: explicit 1Password selection must never fall back to ambient Codecks tokens.
- Keep both packages independently installable, testable, versioned, and publishable.

## Non-Goals

- Reworking the proven `op run --no-masking` credential transport without a concrete defect.
- Adding a general secret broker, credential cache, refresh protocol, daemon, or model-facing secret tool.
- Making 1Password the default credential provider.
- Automatically selecting 1Password merely because `op` is installed.
- Storing a Codecks token or `OP_SERVICE_ACCOUNT_TOKEN` in project files or Pi model-visible configuration.
- Protecting credentials from trusted same-process extensions, same-user process inspection, or a compromised host.
- Removing the generic external-helper provider if there is a documented near-term use for non-1Password adapters.

## Target User Experience

### Existing environment users

No change:

```text
CODECKS_ACCOUNT=<account>
CODECKS_TOKEN=<token>
```

An absent provider selector continues to mean `environment`.

### Built-in 1Password users

The intended configuration becomes conceptually:

```text
CODECKS_CREDENTIAL_PROVIDER=onepassword
PI_CODECKS_ONEPASSWORD_REFERENCE=op://vault/item/field
# Optional override for multiple installations or stricter pinning:
PI_CODECKS_ONEPASSWORD_OP_EXECUTABLE=/absolute/path/to/op
OP_SERVICE_ACCOUNT_TOKEN=<service-account-token>
```

Final names should follow existing Codecks configuration conventions and avoid implying that `pi-onepassword` is required. Most users should not need to configure an executable path: by default, `pi-codecks` resolves `op` once from the trusted startup `PATH` and retains the resulting absolute path. An explicitly configured absolute path remains available for multiple installations or stricter pinning.

The provider selector and optional executable override may be suitable for trusted user-level package configuration. The reference should remain absent from model-visible output because it can disclose vault organization. The service-account token must remain process-only secret input and must not be persisted by package configuration.

Users must not configure a helper module path for the built-in provider.

## Target Architecture

### 1. Preserve the Codecks-owned provider boundary

Keep the asynchronous credential-provider contract and per-top-level-operation lazy resolution already implemented in `pi-codecks`.

Provider selection should support:

- `environment`: current compatibility behavior;
- `onepassword`: built-in Codecks-specific 1Password resolution;
- `external-helper`: optional generic adapter protocol, if retained.

Explicit provider failure remains authoritative and must not trigger fallback.

### 2. Move the proven adapter behavior into `pi-codecks`

Relocate or adapt the current `pi-onepassword` Codecks helper implementation so that `pi-codecks` owns its source, tests, packaging, and documentation.

Preserve these established behaviors:

- fixed `op run --no-masking -- <current Node child>` invocation;
- no shell and no caller-selected child arguments;
- explicit service-account authentication;
- fixed reference binding supplied only through trusted configuration;
- case-insensitive removal of conflicting 1Password session, Connect, alternate service-account, provider, reference, and ambient Codecks credential variables;
- bounded input, output, timeout, cancellation, and child-tree termination;
- no secret in argv, stderr, diagnostics, logs, public errors, or model-facing output;
- fail-closed handling for malformed output, stderr, nonzero exit, timeout, cancellation, and lifecycle failures.

The implementation may retain a private packaged child and bounded stdin/stdout protocol internally if that remains the safest way to preserve `op run` behavior. That internal mechanism should not require user configuration or be presented as a cross-package protocol.

### 3. Separate configuration by sensitivity

Trusted non-secret or reference configuration may identify:

- selected provider;
- an optional absolute `op` executable override;
- 1Password reference;
- bounded timeout settings, if configurable.

Secret values such as `OP_SERVICE_ACCOUNT_TOKEN` must remain in process-only trusted launch configuration. Do not expose provider selection, paths, references, or secret values through Codecks model-facing tool schemas.

When no override is configured, resolve `op` once from explicit entries in the trusted startup `PATH`, canonicalize the selected file to an absolute path, and retain that fixed path for provider execution. Do not implicitly search the target current working directory; a project-local executable is eligible only when its directory is deliberately present in `PATH`. Never accept executable selection from model-facing input. Missing, invalid, or ambiguous discovery must fail closed with credential-free guidance to configure the absolute override.

### 4. Narrow `pi-onepassword`

Remove the Codecks-specific integration surface from `pi-onepassword`, including as applicable:

- `extensions/integrations/codecks-credential-helper.mjs`;
- Codecks external-helper launch and live-validation wrappers;
- sibling `pi-codecks` package discovery and validation;
- Codecks adapter tests and fixtures;
- cross-package composition smoke ownership;
- Codecks-specific README and changelog guidance.

Preserve unrelated `pi-onepassword` functionality and tests. If a genuinely reusable 1Password primitive already exists and can be consumed without introducing a package dependency, it may remain; do not create a new cross-package abstraction solely to avoid moving the small implementation.

### 5. Decide the generic helper's future independently

The built-in `onepassword` provider removes the need for `CODECKS_CREDENTIAL_HELPER_MODULE` in the normal 1Password workflow.

Before deleting the generic `external-helper` provider, assess whether it is an intentional public extension point for Bitwarden, OS keychains, enterprise vaults, or local adapters. If retained:

- keep its protocol manager-neutral;
- keep its existing fail-closed and sanitization guarantees;
- document it as an advanced integration path;
- do not route the built-in 1Password provider through a user-supplied module path.

If there is no concrete intended consumer beyond 1Password, remove the public external-helper configuration and protocol to achieve the simpler product surface.

## Branches and Parallel Subagent Execution

The refactor has dedicated local branches created from the completed credential feature branches:

- `pi-codecks`: `refactor/builtin-onepassword-provider`, based on `work/provider-neutral-credentials`;
- `pi-onepassword`: `refactor/builtin-onepassword-provider`, based on `work/codecks-credential-helper`.

Use the parent agent as orchestrator and final decision-maker. Before launching implementation, list configured subagents and select only executable, non-disabled agents. Launch one coordinated workflow with two distinct mutation lanes and explicit child repository working directories. Each repository has exactly one writer; do not let either worker edit workspace-level plans or the other package.

### Parallel lane A — `pi-codecks` provider implementation

Assign one implementation worker with `cwd` set to the `pi-codecks` repository. It owns:

- built-in `onepassword` provider implementation and packaging;
- default trusted-startup-`PATH` executable resolution plus optional absolute override;
- migration of the causally verified masking behavior;
- provider selection, no-fallback, sanitization, lifecycle, and packed-package tests;
- `pi-codecks` README, security, testing, changelog, and protocol documentation changes;
- evaluation and removal or retention of the generic external-helper provider.

The worker must use immutable source evidence from `pi-onepassword` commit `1d5108c` when migrating adapter behavior rather than reading files that the parallel cleanup worker may be changing. It must preserve the live A/B/A-verified `--no-masking` invocation and masking-faithful deterministic regression.

### Parallel lane B — `pi-onepassword` Codecks cleanup

Assign one implementation worker with `cwd` set to the `pi-onepassword` repository. It owns:

- removal of Codecks-specific adapters, launchers, wrappers, tests, fixtures, scripts, and documentation;
- removal of cross-package composition validation owned only for the Codecks integration;
- preservation of unrelated 1Password functionality and package safety coverage;
- independent tests, typecheck, sensitive-content scan, packed smoke, manifest validation, and dry-run inventory.

The cleanup worker must not redesign `pi-codecks`, edit the workspace plan, change versions, or publish. It should use the branch base as the deletion inventory and report any potentially reusable primitive instead of creating a new cross-package abstraction.

### Coordination and convergence

The two implementation lanes may run concurrently because they write different repositories and the migration source is pinned to an immutable commit. Each worker must return changed files, tests run, validation output, and residual risks. The parent then:

1. compares both results against this plan and resolves any documentation or ownership gaps;
2. runs package-local focused validation from each manifest root;
3. runs any remaining packed integration validation from the owning package only;
4. confirms neither package imports or declares the other;
5. confirms both branch working trees contain only intended changes;
6. updates this workspace plan with verified progress.

After implementation convergence, use at most one fresh-context read-only specialist review covering the cross-package boundary, masking regression, executable resolution, packaging, and credential non-disclosure. The parent applies any accepted fixes through the appropriate single-writer lane or directly after workers have stopped. Request a user checkpoint before adding a second broad review, another specialist, or material scope expansion.

Do not run live credentials in either subagent lane. The completed A/B/A test is sufficient live evidence unless deterministic validation exposes a new, specific hypothesis and the user separately authorizes another live run. Subagents have no authority to merge, push, publish, release, bump versions, or delete the original feature branches.

## Implementation Phases

### Phase 1 — Lock the proven behavior

1. Identify the exact `pi-onepassword` adapter implementation and tests that encode the successful live path.
2. Record the critical regression: real `op run` masks stdout unless `--no-masking` is supplied.
3. Retain deterministic fake-manager tests that faithfully reproduce masking and prove the exact flag ordering.
4. Treat the completed live A/B/A result—success with the flag, failure without it, success after restoration—as verified regression evidence; do not repeat it without a new hypothesis and separate authorization.
5. Enumerate the current `pi-codecks` provider-selection, operation-lifetime, and no-fallback tests.
6. Confirm both working trees are clean before migration.

**Exit criteria:** the behavior to preserve is represented by deterministic tests before old code is removed.

### Phase 2 — Add the built-in `onepassword` provider to `pi-codecks`

1. Add explicit `onepassword` provider selection.
2. Package the fixed child/adapter implementation inside `pi-codecks`.
3. Resolve the packaged child from `pi-codecks` itself rather than from a configured module path.
4. Wire trusted 1Password reference/service-account configuration into the provider.
5. Resolve `op` once from the trusted startup `PATH` by default, with an optional explicit absolute-path override; avoid implicit current-directory discovery and fail closed on missing, invalid, or ambiguous resolution.
6. Preserve one lazy credential resolution per top-level Codecks operation.
7. Prove explicit 1Password failure never falls back to direct or profile Codecks tokens.
8. Keep package loading and environment-provider use independent of an installed `op` CLI.

**Exit criteria:** deterministic tests exercise a normal Codecks request through the built-in provider with inert fake `op`, including masking-faithful success and fail-closed cases.

### Phase 3 — Simplify configuration and documentation

1. Remove the helper-module-path requirement from the 1Password setup.
2. Make the absolute `op` path an optional override rather than required configuration.
3. Document default trusted-startup-`PATH` resolution and explicit executable pinning in `pi-codecks`.
4. Document environment and built-in 1Password provider selection in `pi-codecks`.
5. Clearly separate persisted non-secret settings from process-only secret inputs.
6. Document that the token enters trusted `pi-codecks` memory for HTTPS requests and that this is not host isolation.
7. Retain advanced external-helper documentation only if that provider remains supported.

**Exit criteria:** a user can understand and configure the 1Password path from `pi-codecks` documentation alone.

### Phase 4 — Remove Codecks-specific integration from `pi-onepassword`

1. Delete the Codecks adapter and repository-only Codecks launchers from `pi-onepassword`.
2. Remove obsolete Codecks tests, fixtures, scripts, manifest entries, and documentation.
3. Remove cross-package composition validation from `pi-onepassword`.
4. Ensure the remaining package still passes its own tests, typecheck, sensitive-content scan, pack validation, smoke test, and dry-run inventory.

**Exit criteria:** `pi-onepassword` contains no Codecks-specific runtime or setup surface and remains independently useful.

### Phase 5 — Package and migration validation

1. Run `pi-codecks` unit tests and typecheck.
2. Run packed-tarball validation with no `op` installation and environment-provider coverage.
3. Run packed built-in-provider smoke with inert fake `op` and injected fake fetch.
4. Verify the packed package includes the private child assets needed by the built-in provider.
5. Scan both repositories and packed artifacts for sensitive content.
6. Run `npm pack --dry-run` in each package and review included files.
7. Review diffs for stale helper-module, sibling-package, and cross-package setup references.
8. Do not repeat live credential validation unless a specific unresolved risk requires it and the user separately authorizes it.

**Exit criteria:** both packages validate independently, and packed `pi-codecks` proves the built-in path without network or real credentials.

## Test Strategy

Deterministic tests must cover:

- unchanged absent-selector and explicit environment-provider behavior;
- explicit `onepassword` selection;
- package loading when `op` is absent and 1Password is not selected;
- fixed current-Node child and exact `op run --no-masking --` ordering;
- real-CLI-faithful masking behavior when the flag is absent;
- default executable resolution from explicit startup `PATH` entries, canonical absolute-path retention, optional absolute override, and missing/invalid/ambiguous failure;
- proof that target-current-directory executables are not selected unless their directory is explicitly present in `PATH`;
- reference configuration validation;
- case-insensitive credential and provider environment sanitization;
- no fallback to ambient direct or profile tokens;
- malformed, empty, extra, oversized, or wrong-version child output;
- stderr, nonzero exit, timeout, cancellation, stream errors, and termination races;
- one credential resolution per top-level operation and no cross-operation cache;
- normal read/request execution with inert credential and injected fetch;
- credential omission from argv, public output, errors, diagnostics, logs, fixtures, and tracked files;
- packed `pi-codecks` operation without `pi-onepassword` installed;
- independent `pi-onepassword` validation after Codecks-specific removal.

All credential-shaped values must be inert sentinels. No routine test may access 1Password, Codecks, an external network, or a real account.

## Failure Signals

Do not ship if:

- selecting `onepassword` requires `pi-onepassword` to be installed;
- users must still configure a helper module path or mandatory executable path for the built-in provider;
- default executable discovery can select an implicit target-current-directory binary, silently choose an ambiguous installation, or vary after initial resolution;
- `pi-codecks` invokes `op` when another provider is selected;
- 1Password provider failure falls back to an ambient Codecks token;
- the real masking regression is no longer represented in tests;
- a credential, service-account token, or resolved secret appears in argv, public output, logs, diagnostics, fixtures, or tracked configuration;
- the model can select the provider, executable, reference, or secret through tool arguments;
- `pi-onepassword` retains undocumented Codecks-specific runtime behavior;
- environment-only users require migration;
- packed `pi-codecks` omits the private provider assets or depends on sibling repository paths.

## Acceptance Criteria

- [x] `pi-codecks` provides a built-in, explicitly selected `onepassword` credential provider.
- [x] Existing environment authentication remains the compatibility default.
- [x] The built-in provider requires no `pi-onepassword` installation, helper-module path, or mandatory `op` executable path.
- [x] By default, `op` is resolved once from explicit trusted startup `PATH` entries to a fixed absolute path; an optional absolute override supports pinning, and missing/invalid/ambiguous resolution fails closed.
- [x] The live A/B/A-verified `op run --no-masking -- <fixed child>` behavior is preserved and regression-tested.
- [x] Explicit 1Password failures remain redacted and never fall back to ambient Codecks tokens.
- [x] Credentials remain absent from model-facing schemas/results, argv, diagnostics, logs, fixtures, and tracked configuration.
- [x] 1Password code remains lazy and inactive unless selected.
- [x] `pi-onepassword` no longer ships Codecks-specific adapter or launcher code.
- [x] Both packages pass independent tests, typechecks, package validation, smoke tests, sensitive-content checks, and dry-run inventory review.
- [x] Packed `pi-codecks` proves the built-in provider with inert fakes and no sibling package dependency.
- [x] Documentation explains environment, built-in 1Password, and the retained advanced external-helper path accurately.
- [x] No unnecessary repeat live credential check, publication, push, release, or version bump occurred.

## Implementation Progress — 2026-08-11

Parallel implementation completed on the two dedicated refactor branches with one writer per repository.

### `pi-codecks`

- Added the built-in explicit `onepassword` provider and packaged fixed credential child.
- Preserved the causally verified `op run --no-masking -- <fixed Node child>` behavior.
- Preserved the environment provider as default and retained the manager-neutral external-helper as an advanced extension point.
- Added optional absolute executable pinning plus default one-time resolution from explicit startup `PATH` entries, with canonical absolute retention, ambiguity rejection, and no implicit current-directory lookup.
- Added isolated subprocess coverage for default discovery, ambiguity, empty-entry/current-directory exclusion, missing paths, and retained resolution.
- Extended packed-tarball smoke to execute the installed built-in provider with inert fake manager and fetch behavior, without `pi-onepassword`, network, or credentials.
- Updated package, security, testing, protocol, skill, README, and changelog guidance.

### `pi-onepassword`

- Removed the Codecks-specific adapter, PowerShell launchers/wrappers, composition smoke, tests, fixtures, manifest entries, and documentation.
- Preserved the unrelated generic trusted fixed-child primitive and Bash safety package behavior.
- Introduced no dependency or abstraction back to `pi-codecks`.

### Review and validation

The single planned fresh-context specialist review confirmed provider authority, no fallback, exact masking invocation, sanitization, package independence, and focused cleanup. It initially identified two must-fix validation gaps—isolated startup-`PATH` coverage and packed built-in-provider execution—and two documentation defects. The `pi-codecks` writer corrected all four findings.

Parent reruns then passed:

- `pi-codecks`: clean-environment full unit suite, typecheck, packed-manifest validation, and packed smoke with inert external-helper and built-in 1Password coverage;
- `pi-onepassword`: full tests, typecheck, sensitive-content scan, packed-manifest validation, and packed smoke;
- diff whitespace checks and manifest dependency inspection for both repositories.

After deterministic validation, the user separately performed an authorized live test from their normal target working directory using the local `pi-codecks` refactor branch and built-in `onepassword` provider. The known-existing `codecks_card_get` retrieval succeeded. Privacy-safe session analysis of `019fee40-3451-74e2-9a82-1977f6427971` confirmed one successful `pi-codecks` call, zero structured or fallback failure signals, no correlated incidents, and a complete session; no credential, account, reference, card body, or other sensitive payload was retained in this plan.

This live result verifies the simplified runtime path without `pi-onepassword` installation or a configured external-helper module.

## Release Preparation and Integration — 2026-08-11

Release preparation completed after the implementation and live validation:

- `pi-codecks` was prepared as `0.10.0`; the final squash-merged release commit `4118b20` includes a coherent net changelog, deterministic credential-environment isolation, declared runtime dependency resolution, cache-independent packed-consumer validation, and exclusion of maintainer-only release procedure from the npm artifact.
- `pi-onepassword` was prepared as `0.2.0`; release commit `07fc739` and public-install metadata correction `3e6bef6` include a coherent release changelog with no intermediate Codecks adapter history.
- Both candidates passed package-local tests, typecheck, clean install, packed-manifest validation, packed smoke, dry-run inventory, and applicable sensitive-content/repository scans at their exact candidate commits.
- `pi-codecks` packs 26 consumer-purpose files and now declares its runtime `typebox` import as a runtime dependency; its network-free packed smoke supplies the exact locked TypeBox tarball and verifies npm installs and resolves it from the candidate's dependency metadata.
- `pi-onepassword` packs eight consumer-purpose files and contains no Codecks-specific adapter or launcher.

Both refactor branches were integrated into each package's local `main`. The refactor and superseded local work branches were deleted after ancestry-safe integration. `pi-onepassword` main commit `3e6bef6` was pushed directly and matches `origin/main`; annotated tag and GitHub Release `v0.2.0` target that exact commit. By user decision, it was released on GitHub but not published to npm.

`pi-codecks` required a protected pull request. PR #19 passed Node 20/22/24 tests and public-package validation, then squash-merged as `4118b20`. The exact merged main commit passed protected live integration and public CI. Annotated tag `v0.10.0` and the matching GitHub Release triggered the trusted-publishing workflow, which passed all release validation and published `@aefree/pi-codecks@0.10.0` with provenance. npm `gitHead`, the dereferenced tag, GitHub Release target, and local/remote main all resolve to `4118b200144886b9e18b00bcedae9274cc31d648`.

No npm publication was attempted for `pi-onepassword`. Both package repositories are clean and synchronized with their remotes.

## Relationship to the Previous Plan

This plan supersedes the ownership decision in `docs/plans/2026-08-09-add-provider-neutral-codecks-credentials-plan.md` that placed manager-specific adapters in separate packages. It does not reverse that plan's provider-neutral core, environment compatibility, lazy per-operation resolution, fail-closed behavior, or credential-handling safeguards.

The earlier implementation remains valuable proof: the normal Codecks authentication path works. The next step is to preserve that evidence while reducing package coordination and user configuration.
