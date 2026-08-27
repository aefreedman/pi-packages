---
title: "Make Unity Editor Resolution Project-Version Driven"
status: complete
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

## Problem statement

The selected Unity project's `ProjectSettings/ProjectVersion.txt` declares the Editor version required by that project. The preferred Unity CLI route can use that project-derived version while resolving installed Editors. Direct Editor fallback can likewise derive standard installation candidates from the declared version.

Before implementation, the direct-resolution order in `pi-unity/src/unity-launch.ts` checked the per-call `unityEditorPath` override, `UNITY_EDITOR_PATH`, legacy `UNITY_PATH`, and only then standard installation candidates derived from the project's Unity version.

The resolver checked whether an override path was executable but did not verify that the executable matched the project's declared Unity version. A stale machine-global override could therefore take precedence over a correct exact-version installation and launch the wrong Editor. The feature branch removes these override routes.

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
3. Remove the explicit per-call `unityEditorPath` parameter and its internal forwarding.
4. Update public docs, skills, tests, and `## Unreleased` guidance for the selected policy.

### Out of scope

- Changing connected Pipeline routing or pi-unity 0.11.0 normalized test outcomes.
- Installing or upgrading Unity Editors.
- Editing `ProjectVersion.txt`.
- Adding broad filesystem searches for Unity installations.
- Adding startup warnings for missing Editors when no Unity launch is requested.
- Changing `UNITY_CLI_PATH`, which selects the Unity CLI executable rather than a project Editor version.

## Confirmed design decisions

### Environment overrides

Remove `UNITY_EDITOR_PATH` and `UNITY_PATH` immediately from `resolveUnityEditorPath`; do not stage a deprecation release. The package README does not document either variable, the only public package guidance is one support claim in `skills/unity-batchmode-tests/SKILL.md`, and no existing test establishes either variable as a compatibility contract. Ignoring a configured variable is intentional: it must not alter resolution or trigger a startup warning.

### Explicit per-call override

Remove `unityEditorPath` from the active schemas for `unity_open_editor` and `unity_launch_batchmode`, and remove its forwarding through both Unity CLI and direct Editor routes. Also remove the field from dormant/legacy internal schemas and types when they remain in the source; do not leave a second unsupported path-based route.

This chooses removal over compatibility fallback because the current implementation can prove only executability. Path naming is not version proof, and launching an Editor to query its version could open the GUI, import the project, or acquire its lock. Nonstandard installations remain supported only when Unity CLI can resolve the declared version or when they match the existing bounded exact-version candidate layouts, including `C:/UnityInstalls/<version>/...` and the current Linux candidates.

Pi's `prepareArguments` hook runs before strict schema validation and is intended to transform old accepted input into a current schema shape. For a legacy `unityEditorPath`, silently dropping the field would conceal that the caller's requested override was not honored, while retaining it would preserve the unsafe contract. Therefore do not add a compatibility shim: strict schema rejection is the explicit, safe outcome for resumed calls that still contain the removed field.

### Unity CLI contract

Keep `--editor-version <ProjectVersion.txt version>` on `unity open`, `unity run`, and applicable isolated test routes. Remove `--editor-path` construction from project launch flows. `UNITY_CLI_PATH` remains supported because it selects the CLI executable, not the project Editor. If focused tests or current CLI help show that exact-version selection cannot work without `--editor-path`, stop and escalate rather than weakening project authority.

## Phase 0 — Inventory and compatibility decision

- [x] Inventory every use of `resolveUnityEditorPath`, `unityEditorPath`, `UNITY_EDITOR_PATH`, and `UNITY_PATH` in source, tests, README, skills, and examples.
- [x] Confirm the current Unity CLI command builders receive the exact version read from `ProjectVersion.txt` through `candidate.unityVersion`.
- [x] Inventory Windows, macOS, and Linux standard installation candidates and verify they are constructed from the exact declared version.
- [x] Determine that package documentation does not justify staged deprecation: only `skills/unity-batchmode-tests/SKILL.md` claims override support.
- [x] Choose removal of the explicit per-call override because no reliable, non-launching version-verification seam exists.

Implemented seams:

- `pi-unity/src/unity-launch.ts`: version-derived candidate resolution and actionable exact-version failure guidance.
- `pi-unity/src/unity-core.ts`: bounded exact-version candidate construction.
- `pi-unity/src/unity-projects.ts`: authoritative `ProjectVersion.txt` read.
- `pi-unity/index.ts`: strict active tool schemas and project-version forwarding.
- `pi-unity/src/unity-cli.ts`: version-driven command construction without Editor-path options.
- `pi-unity/tests/unity-launch.test.ts`, `tests/unity-cli.test.ts`, and `tests/unity-registration.test.ts`: deterministic resolution, command, and schema coverage.
- `pi-unity/skills/unity-batchmode-tests/SKILL.md`: exact-version guidance without arbitrary path fallbacks.

**Gate:** the implementation policy cannot launch a different or unverifiable Editor version merely because an override path exists.

## Phase 1 — Resolution changes

- [x] Remove `UNITY_EDITOR_PATH` and `UNITY_PATH` from implicit resolution precedence.
- [x] Keep the exact version from `ProjectVersion.txt` as the input to both Unity CLI `--editor-version` and direct standard-install candidate construction.
- [x] Remove `unityEditorPath` from active tool schemas, handler parameter types, direct resolver calls, and Unity CLI command construction; remove dead compatibility surfaces rather than retaining an undocumented route.
- [x] When no exact-version Editor can be resolved, throw a concise error naming the required project version and the safe next action: install that version through the user's normal Unity installation workflow or use Unity CLI after it can resolve that version.
- [x] Do not suggest setting a global Editor-path environment variable.
- [x] Preserve cancellation, exact-project selection, single-process checks, and existing launch authorization boundaries.

**Gate:** a stale global variable cannot override an exact-version installation, and no fallback launches a known-mismatched or unverifiable Editor.

## Phase 2 — Tests and public guidance

- [x] Add a focused resolver test file and include it in `package.json`'s declared test command. Cover exact-version standard candidates, missing exact versions, and both environment variables set to executable stale/wrong-version paths that must be ignored.
- [x] Test Unity CLI command construction continues to receive the version from `ProjectVersion.txt` and cannot add `--editor-path` through project launch options.
- [x] Assert active tool schemas are strict and omit `unityEditorPath`; cover legacy raw arguments as schema-invalid rather than silently ignored.
- [x] Update `unity-batchmode-tests` guidance and any inventory-discovered public text; README required no change.
- [x] Remove now-unused override normalization and CLI option code.
- [x] Add a concise `## Unreleased` entry without bumping the package version.

## Subagent implementation contract

Implementation should use one writer in the `pi-unity/` repository, followed by one fresh read-only reviewer. Do not split schema, source, tests, and docs across concurrent writers because the public contract and command-routing changes are coupled.

Writer handoff:

1. Read this plan and inspect the current `pi-unity` worktree before editing; stop on unrelated local changes that overlap the target files.
2. Implement Phases 1 and 2 as one bounded change. The authoritative invariants are: no Editor-path override input, exact project version always reaches CLI selection, and direct fallback uses only exact-version candidates.
3. Run focused resolver, CLI, and registration tests first, then the full declared suite.
4. Report changed files, commands and results, remaining risks, and whether any current Unity CLI behavior contradicted the plan. Do not commit, merge, publish, or bump the version.

Reviewer handoff:

- Review the final diff for alternate path-based selection routes, strict-schema/legacy-session behavior, exact-version propagation, deterministic tests, and public guidance consistency.
- Report only evidence-backed P0/P1/P2 findings with file references. Do not edit files.

Parent stop conditions:

- Stop if Unity CLI exact-version resolution demonstrably requires `--editor-path`.
- Stop if removing the parameter strands a documented supported installation layout not covered by Unity CLI or bounded candidates.
- Stop if any proposed version check requires launching Unity or inferring identity from path text.
- Stop on unrelated overlapping worktree changes; do not overwrite or merge them silently.

## Implementation outcome

Implemented on `fix/project-version-driven-editor-resolution` in four atomic commits:

1. `150b44f` — `fix: resolve Unity Editors by project version`
2. `98fc5cc` — `docs: document project-version Editor resolution`
3. `55938ad` — `test: make editor resolution coverage deterministic`
4. `a51e62b` — `docs: remove arbitrary Unity Editor path guidance`

The initial read-only review found one blocking guidance contradiction and two test gaps. The follow-up commits removed arbitrary Editor-path advice, isolated resolver tests from real `/opt` installations, and added isolated `unity test` version-propagation coverage. No unresolved implementation findings remain. The branch has not been merged, pushed, published, or version-bumped.

## Validation

- [x] Run pi-unity's full declared test suite from `pi-unity/`.
- [x] Run `git diff --check`.
- [x] Review source, docs, skills, fixtures, and lockfiles for machine-specific paths or private data.
- [x] Run `npm pack --dry-run` from `pi-unity/` and inspect the 28 included public files.
- [x] Perform one justified read-only review of the final public diff and address all findings.

## Acceptance criteria

- [x] `ProjectVersion.txt` is the sole authority for the required Unity Editor version.
- [x] Unity CLI routes receive that exact project-derived version.
- [x] Direct fallback selects only an executable from bounded candidates constructed with the exact declared version.
- [x] `UNITY_EDITOR_PATH` and `UNITY_PATH` cannot alter Editor selection.
- [x] The explicit `unityEditorPath` parameter and all internal forwarding are removed.
- [x] Missing exact-version installations fail clearly without installation, environment mutation, or fallback to another version.
- [x] Public guidance no longer recommends machine-global or arbitrary Unity Editor paths.
- [x] Tests and package validation pass.

## Risks and stop conditions

### Compatibility break for nonstandard installations

Mitigation: preserve the bounded version-derived installation candidates and rely on Unity CLI's exact-version resolution for other layouts. Stop if implementation evidence shows removal would strand a documented supported layout without a safe project-version-aware replacement.

### Version verification launches Unity unexpectedly

Mitigation: prefer Unity CLI inventory or non-launching trusted metadata. Stop and choose override removal if verification would open the GUI, import the project, acquire its lock, or otherwise create lifecycle side effects.

### Path conventions are mistaken for version proof

Mitigation: a directory name containing the expected version is only a discovery hint, not proof for arbitrary overrides. Reject unverifiable overrides rather than accepting path text.

### Scope expands into Unity installation management

Mitigation: report the missing required version and stop. Do not invoke Hub installation, download an Editor, change `ProjectVersion.txt`, or select a nearby version.
