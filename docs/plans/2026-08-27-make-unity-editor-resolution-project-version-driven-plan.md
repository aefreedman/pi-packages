---
title: "Make Unity Editor Resolution Project-Version Driven"
status: proposed
packages:
  - pi-unity
tags:
  - fix
  - reliability
  - unity
  - executable-resolution
---
# Make Unity Editor Resolution Project-Version Driven

## Purpose

Ensure pi-unity selects an Editor compatible with the exact Unity version declared by the selected project instead of allowing machine-global executable-path environment variables to silently override project authority.

This plan is independent of the 2026-08-25 package capability diagnostics plan. It does not authorize a package version bump, release, publication, Unity installation, or changes to a user's environment.

## Problem statement

The selected Unity project's `ProjectSettings/ProjectVersion.txt` declares the Editor version required by that project. The preferred Unity CLI route can use that project-derived version while resolving installed Editors. Direct Editor fallback can likewise derive standard installation candidates from the declared version.

The current direct-resolution order in `pi-unity/src/unity-launch.ts` checks:

1. the per-call `unityEditorPath` override;
2. `UNITY_EDITOR_PATH`;
3. legacy `UNITY_PATH`;
4. standard installation candidates derived from the project's Unity version.

The resolver currently checks whether an override path is executable but does not verify that the executable matches the project's declared Unity version. A stale machine-global override can therefore take precedence over a correct exact-version installation and launch the wrong Editor. This is especially fragile across multiple projects, machines, upgrades, and removed installations.

The problem to solve is not general executable diagnostics. It is preventing configuration outside the project from defeating project-version-based Editor selection.

## Desired behavior

- Treat `ProjectSettings/ProjectVersion.txt` as the authoritative required Editor version.
- Prefer Unity CLI resolution using the project-derived version when the requested workflow supports Unity CLI.
- For direct Editor fallback, discover only candidates associated with the declared project version and verify that the selected executable is usable.
- Do not use `UNITY_EDITOR_PATH` or `UNITY_PATH` as implicit machine-global resolution inputs.
- Fail clearly when the exact required Editor version cannot be resolved; do not silently select another installed version.
- Never install Unity, open Unity Hub, mutate the project version, or rewrite user configuration automatically.

## Scope

### In scope

1. Remove `UNITY_EDITOR_PATH` and `UNITY_PATH` from implicit Editor resolution.
2. Preserve project-version-driven Unity CLI and standard-install discovery.
3. Decide the compatibility policy for the explicit per-call `unityEditorPath` parameter.
4. Update public docs, skills, tests, and `## Unreleased` guidance for the selected policy.

### Out of scope

- Changing connected Pipeline routing or pi-unity 0.11.0 normalized test outcomes.
- Installing or upgrading Unity Editors.
- Editing `ProjectVersion.txt`.
- Adding broad filesystem searches for Unity installations.
- Adding startup warnings for missing Editors when no Unity launch is requested.
- Changing `UNITY_CLI_PATH`, which selects the Unity CLI executable rather than a project Editor version.

## Design decisions to confirm

### Environment overrides

Deprecate and remove `UNITY_EDITOR_PATH` and `UNITY_PATH` from `resolveUnityEditorPath`. They are global, version-agnostic, and redundant with project-derived Unity CLI and standard-install resolution.

Before removal, inventory public documentation and tests to determine whether a staged deprecation is needed. If compatibility policy requires a transition release, emit a bounded tool-time deprecation error or warning only when one of these variables is actually set and a direct Editor route is requested. Do not add a startup warning.

### Explicit per-call override

A per-call `unityEditorPath` is narrower than an environment variable but can still select the wrong version. Choose one of these policies before implementation:

1. **Preferred:** remove the parameter from normal public tools and rely exclusively on project-version-driven discovery.
2. **Compatibility fallback:** retain it only for exceptional nonstandard installations, but verify the executable's Editor version against `ProjectVersion.txt` before launch and reject mismatch or unverifiable identity.

Do not retain the current executable-bit-only acceptance behavior. If safe, bounded version verification cannot be implemented without launching an Editor process with uncertain side effects, choose removal rather than weak path-name inference.

Older persisted tool calls must be considered. If the public parameter is removed, use Pi's `prepareArguments` compatibility seam only to reject or safely ignore the legacy field with explicit guidance; do not keep it in the active schema solely for resumed sessions.

## Phase 0 — Inventory and compatibility decision

- [ ] Inventory every use of `resolveUnityEditorPath`, `unityEditorPath`, `UNITY_EDITOR_PATH`, and `UNITY_PATH` in source, tests, README, skills, and examples.
- [ ] Confirm how Unity CLI selects an installed Editor when passed the exact version read from `ProjectVersion.txt`.
- [ ] Inventory supported Windows and macOS standard installation candidates and verify they are constructed from the exact declared version.
- [ ] Determine whether public releases documented the environment variables strongly enough to require staged deprecation.
- [ ] Choose and record the explicit per-call override policy.

**Gate:** the implementation policy cannot launch a different or unverifiable Editor version merely because an override path exists.

## Phase 1 — Resolution changes

- [ ] Remove `UNITY_EDITOR_PATH` and `UNITY_PATH` from implicit resolution precedence.
- [ ] Keep the exact version from `ProjectVersion.txt` as the input to both Unity CLI `--editor-version` and direct standard-install candidate construction.
- [ ] Implement the chosen `unityEditorPath` policy: remove it, or require reliable exact-version verification before use.
- [ ] When no exact-version Editor can be resolved, throw a concise error naming the required project version and the safe next action: install that version through the user's normal Unity installation workflow or use Unity CLI after it can resolve that version.
- [ ] Do not suggest setting a global Editor-path environment variable.
- [ ] Preserve cancellation, exact-project selection, single-process checks, and existing launch authorization boundaries.

**Gate:** a stale global variable cannot override an exact-version installation, and no fallback launches a known-mismatched or unverifiable Editor.

## Phase 2 — Tests and public guidance

- [ ] Add deterministic tests proving `UNITY_EDITOR_PATH` and `UNITY_PATH` no longer affect resolution.
- [ ] Test exact-version standard installations, missing exact versions, stale paths, executable wrong-version candidates, and supported nonstandard-install behavior under the chosen per-call policy.
- [ ] Test Unity CLI command construction continues to receive the version from `ProjectVersion.txt` without a fixed Editor path.
- [ ] Update README and `unity-batchmode-tests` guidance to remove environment-variable setup instructions.
- [ ] Update tool schemas and prompt guidance if `unityEditorPath` is removed or restricted.
- [ ] Add a concise `## Unreleased` entry when implementation is authorized; do not bump the package version.

## Validation

- [ ] Run pi-unity's full declared test suite from `pi-unity/`.
- [ ] Run `git diff --check`.
- [ ] Review source, docs, skills, fixtures, and lockfiles for machine-specific paths or private data.
- [ ] Run `npm pack --dry-run` from `pi-unity/` and inspect included files.
- [ ] Perform at most one justified read-only review of the final public diff.

## Acceptance criteria

- [ ] `ProjectVersion.txt` is the sole authority for the required Unity Editor version.
- [ ] Unity CLI routes receive that exact project-derived version.
- [ ] Direct fallback selects only a verified exact-version Editor.
- [ ] `UNITY_EDITOR_PATH` and `UNITY_PATH` cannot alter Editor selection.
- [ ] The explicit `unityEditorPath` parameter is removed or reliably version-verified.
- [ ] Missing exact-version installations fail clearly without installation, environment mutation, or fallback to another version.
- [ ] Public guidance no longer recommends machine-global Unity Editor path variables.
- [ ] Tests and package validation pass.

## Risks and stop conditions

### Compatibility break for nonstandard installations

Mitigation: inventory documented usage and choose an explicit transition policy. Stop if removal would strand a supported installation layout without a safe project-version-aware replacement.

### Version verification launches Unity unexpectedly

Mitigation: prefer Unity CLI inventory or non-launching trusted metadata. Stop and choose override removal if verification would open the GUI, import the project, acquire its lock, or otherwise create lifecycle side effects.

### Path conventions are mistaken for version proof

Mitigation: a directory name containing the expected version is only a discovery hint, not proof for arbitrary overrides. Reject unverifiable overrides rather than accepting path text.

### Scope expands into Unity installation management

Mitigation: report the missing required version and stop. Do not invoke Hub installation, download an Editor, change `ProjectVersion.txt`, or select a nearby version.
