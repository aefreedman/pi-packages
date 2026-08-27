---
title: "Make Unity CLI Authoritative for Project Launches"
status: ready
packages:
  - pi-unity
tags:
  - refactor
  - reliability
  - unity
  - unity-cli
  - executable-resolution
---
# Make Unity CLI Authoritative for Project Launches

## Purpose

Make Unity CLI the primary authority for project Editor-version discovery and installed-Editor resolution. Keep pi-unity's manual `ProjectVersion.txt` parsing and executable probing only for the explicit or unavoidable direct Editor fallback.

## Prerequisite and branch boundary

This work starts only after `fix/project-version-driven-editor-resolution` is merged into `pi-unity`'s `main` branch. That prerequisite branch establishes the safe baseline by removing machine-global and per-call Editor-path overrides.

At the beginning of implementation:

1. verify the prerequisite commits are present on `main`;
2. verify the `pi-unity` worktree is clean;
3. update local `main` by fast-forward only when authorized and required;
4. create a new feature branch from that merged `main`;
5. do not implement this plan on `fix/project-version-driven-editor-resolution`.

Suggested branch name: `refactor/unity-cli-authoritative-launches`.

## Confirmed Unity CLI behavior

The installed Unity CLI 1.0.0-beta.6 command help documents:

- `unity open <project>` as opening a project with the correct Editor version;
- `unity run <project>` `--editor-version` as an override, with the default read from `ProjectVersion.txt`;
- `unity test <project>` `--editor-version` as an override, with the default read from `ProjectVersion.txt`;
- `unity projects info <project> --json` as project metadata output;
- `unity projects list --editor-version` as version-bearing project inventory;
- `unity projects upgrade <project>` as the explicit project-upgrade workflow.

Therefore ordinary `open`, `run`, and `test` calls should pass the selected project and omit `--editor-version`. Supplying a version changes the normal selection contract and belongs only to a separately designed, explicitly authorized upgrade workflow.

Treat the installed CLI help as implementation evidence, not a permanent undocumented assumption. Capture command-construction tests in pi-unity and stop if the supported Unity CLI version's documented behavior differs during implementation.

## Problem statement

The current code still reflects pi-unity's pre-Unity-CLI architecture:

- project discovery eagerly reads `ProjectSettings/ProjectVersion.txt` into every `UnityProjectCandidate`;
- ordinary Unity CLI `open`, `run`, and `test` calls receive that manually parsed version through `--editor-version`;
- some CLI routes attempt `resolveUnityEditorPath` before or while choosing the CLI route, even though Unity CLI resolves the Editor itself;
- CLI command construction and direct executable launch behavior remain interleaved in `index.ts`, `src/unity-cli.ts`, `src/unity-launch.ts`, and project-candidate metadata;
- the name `editorVersion` does not distinguish ordinary project-derived behavior from an intentional override/upgrade request.

This duplication increases coupling and risks turning an upgrade override into routine behavior. It also makes direct executable fallback look like a peer architecture rather than retained compatibility infrastructure.

## Desired architecture

### Primary Unity CLI path

For ordinary CLI-backed `open`, `run`, and `test` workflows:

1. resolve the exact project root;
2. enforce the existing lifecycle, busy-project, cancellation, and authorization guards;
3. invoke Unity CLI with the project path;
4. let Unity CLI read `ProjectVersion.txt` and resolve the matching installed Editor;
5. do not resolve or probe a direct Editor executable;
6. do not pass `--editor-version`, `--editor-path`, or `--allow-install`.

Unity CLI failures remain failures. Do not silently retry a failed or timed-out CLI operation through direct Editor launch.

### Direct Editor fallback

The direct route remains available because pi-unity already supports it and because Unity CLI can be unavailable. It owns all manual behavior required to launch safely without Unity CLI:

- read and parse `ProjectSettings/ProjectVersion.txt`;
- construct bounded candidates from the exact declared version;
- verify executable usability;
- enforce same-project process and lock safety;
- launch the direct GUI or batchmode process;
- return exact-version, actionable failure guidance.

Do not broaden candidate discovery, infer versions from arbitrary paths, restore path overrides, install Editors, or mutate project versions.

### Project metadata

Project identity and project version are separate concerns:

- project selection needs a canonical root and display name;
- Unity CLI routes do not need pi-unity to parse the version before launch;
- direct fallback needs the manual version;
- connected Pipeline/status output may use CLI-reported version when available;
- manual parsing remains a bounded fallback when CLI metadata is unavailable or the direct route requires it.

Avoid replacing eager manual parsing with an eager `unity projects info` subprocess for every candidate. CLI metadata should be queried only when a workflow needs it and its cost/error behavior is justified.

## Design decisions

### Ordinary version options

Remove automatic `editorVersion: candidate.unityVersion` population from ordinary `unity open`, `unity run`, and `unity test` routes.

If low-level command builders retain version override support for future use, rename it to make intent explicit, such as `editorVersionOverride`, and keep it unexposed by current public tools. Do not add an upgrade parameter as part of this refactor.

### Module boundary

Split code by launch authority rather than merely moving functions:

- keep Unity CLI command construction, invocation metadata, and CLI discovery/parsing in `src/unity-cli.ts` or a focused `src/unity-cli-launch.ts` extracted when it materially improves ownership;
- move direct executable resolution and direct process-launch helpers into a clearly fallback-owned module such as `src/unity-editor-fallback.ts`;
- keep shared argument normalization in a neutral module only when both paths genuinely use it;
- ensure `index.ts` selects a route before invoking route-specific resolution.

Exact filenames may change during implementation, but the dependency direction must remain: the Unity CLI path must not depend on the direct fallback resolver.

### Candidate shape

Refactor `UnityProjectCandidate` so ordinary project selection does not require eager `unityVersion` parsing. Prefer identity fields plus lazy/version-specific helpers over a permanently optional field that callers can misuse without checking provenance.

Where version evidence is displayed or required, label its provenance in code and tests: Unity CLI metadata, connected instance metadata, or manual `ProjectVersion.txt` fallback.

### Unity CLI capability warning

Follow the established pi-file-discovery ripgrep-warning pattern in `pi-file-discovery/extensions/index.ts`:

- probe the configured Unity CLI command with a bounded `unity --version` call during `session_start`;
- warn once per Pi runtime in UI-capable sessions when `unity` is unavailable or `UNITY_CLI_PATH` is invalid;
- use a `Symbol.for(...)` runtime sentinel so extension reloads or multiple session scopes do not repeat the warning;
- keep warning text privacy-safe and never display a configured executable path;
- identify installing Unity CLI as the preferred resolution, then tell the user to restart or reload Pi;
- retain actionable tool-time errors in non-interactive modes and when a CLI-only workflow is requested;
- do not warn when the probe is cancelled, and do not turn a timeout or malformed response into evidence that another backend should be launched.

The warning is capability guidance, not a startup gate. Existing direct Editor fallback remains available for workflows that support it, but public messaging should make clear that installing Unity CLI restores the primary and most complete workflow.

### No implicit lifecycle fallback

Launcher selection may fall back from unavailable Unity CLI to the direct route where current public behavior permits it. Once a Unity CLI command has been dispatched, timeout, nonzero exit, malformed output, or missing artifacts must not trigger a direct relaunch.

## Scope

### In scope

1. Stop passing project-derived `--editor-version` to ordinary Unity CLI `open`, `run`, and `test` commands.
2. Ensure CLI routes never call direct Editor executable resolution.
3. Separate direct fallback code from Unity CLI-centric launch code.
4. Decouple project identity discovery from eager manual version parsing where compatible with existing status/Pipeline contracts.
5. Use Unity CLI project/version output where it is already needed and available; retain manual parsing as fallback/direct-route support.
6. Add a once-per-runtime UI capability warning when Unity CLI is not installed or its configured command is invalid.
7. Update tests, public guidance, and `CHANGELOG.md` under `## Unreleased`.

### Out of scope

- Adding or exposing a project-upgrade workflow.
- Passing `--editor-version`, `UNITY_EDITOR_VERSION`, `--editor-path`, or `--allow-install` from current public tools.
- Installing or upgrading Unity Editors.
- Editing `ProjectVersion.txt`.
- Removing direct Editor fallback entirely.
- Changing connected Pipeline lifecycle semantics or normalized test outcomes.
- Broad filesystem searches for Editor installations.
- Version bumps, publication, push, or release.

## Phase 0 — Baseline and inventory

- [ ] Confirm `fix/project-version-driven-editor-resolution` is merged into `main` and record the merge/base commit.
- [ ] Create `refactor/unity-cli-authoritative-launches` from clean, merged `main`.
- [ ] Inventory every eager `candidate.unityVersion` use and classify it as CLI launch, direct fallback, Pipeline identity/capability logic, user-facing metadata, or test fixture.
- [ ] Inventory every `resolveUnityEditorPath` call and prove which route owns it.
- [ ] Capture the supported Unity CLI help/contracts for `open`, `run`, `test`, `projects info`, and project upgrade behavior.
- [ ] Identify public text that implies pi-unity must supply a version to Unity CLI.
- [ ] Read the pi-file-discovery `c2a93ef` warning implementation and tests, then record which behavior is reused versus intentionally different for Unity CLI.

**Gate:** no implementation begins from the old feature branch or an unmerged baseline.

## Phase 1 — Route and module separation

- [ ] Make route selection occur before any direct Editor executable resolution.
- [ ] Ensure Unity CLI-backed GUI, batchmode, and isolated-test routes invoke CLI without `--editor-version` and without direct resolver calls.
- [ ] Move direct resolution and direct launch helpers behind a fallback-owned module boundary.
- [ ] Preserve direct fallback's exact-version candidate construction and failure behavior.
- [ ] Rename retained low-level version option(s) to explicit override terminology, or remove them if no authorized caller remains.
- [ ] Preserve cancellation, process identity, project locking, graphics selection, and no-relaunch-on-uncertainty behavior.

**Gate:** a Unity CLI route cannot probe or resolve a direct Editor executable before or after dispatch.

## Phase 2 — Project metadata separation

- [ ] Separate project identity discovery from manual project-version parsing.
- [ ] Load `ProjectVersion.txt` lazily for direct fallback and bounded no-CLI metadata needs.
- [ ] Use CLI-reported project or connected-instance version when the relevant CLI call already supplies trustworthy structured metadata.
- [ ] Avoid adding unconditional `unity projects info` calls to candidate enumeration or every tool invocation.
- [ ] Preserve exact-copy Pipeline checks that genuinely require a known project/instance version, with explicit evidence provenance.
- [ ] Keep user-facing status useful when CLI metadata is unavailable.

**Gate:** removing eager parsing must not weaken exact-project identity or connected Pipeline safety.

## Phase 3 — Unity CLI capability warning

- [ ] Extract or reuse one bounded Unity CLI availability probe rather than duplicating `canUseUnityCli` logic across startup and tool routes.
- [ ] Register a `session_start` capability check that warns only in UI-capable sessions.
- [ ] Deduplicate the warning once per Pi runtime across reloads and session scopes with a package-owned `Symbol.for(...)` sentinel.
- [ ] Make the warning recommend installing Unity CLI and restarting or reloading Pi; do not present direct executable fallback as the preferred fix.
- [ ] Keep configured paths and raw probe output out of the warning.
- [ ] Preserve tool-time errors for headless/non-interactive and explicitly CLI-only requests.
- [ ] Test missing command, invalid `UNITY_CLI_PATH`, successful probe, duplicate session starts, reload-equivalent registration, no-UI context, cancellation, and privacy-safe text.

**Gate:** the warning must not launch Unity, install software, expose local paths, repeat per session, or disable safe fallback behavior.

## Phase 4 — Tests and public guidance

- [ ] Test ordinary `createUnityCliOpenCommand`, `createUnityCliRunCommand`, and `createUnityCliTestCommand` output omits `--editor-version`.
- [ ] Test any retained explicit override option emits `--editor-version` only when deliberately supplied.
- [ ] Test CLI routes do not call `resolveUnityEditorPath` or filesystem candidate probing.
- [ ] Test direct fallback still reads the declared version and selects only bounded exact-version candidates.
- [ ] Test unavailable CLI may select the existing direct fallback, while dispatched CLI failure/timeout never relaunches directly.
- [ ] Test project selection no longer requires eager version parsing, including malformed/missing version behavior appropriate to CLI and fallback routes.
- [ ] Update README, tool descriptions, prompt guidance, and `unity-batchmode-tests` guidance to describe Unity CLI as authoritative and direct launch as exceptional fallback.
- [ ] Add a concise `## Unreleased` changelog entry without bumping the package version.

## Validation

- [ ] Run focused CLI command, project discovery, direct fallback, registration, batchmode, and unified-test tests.
- [ ] Run the full declared test suite from `pi-unity/`.
- [ ] Run `git diff --check`.
- [ ] Search the final source and guidance for unintended ordinary `--editor-version`, `editorVersion`, and `resolveUnityEditorPath` routing.
- [ ] Review source, docs, tests, fixtures, and lockfiles for machine-specific paths or private data.
- [ ] Run `npm pack --dry-run` from `pi-unity/` and inspect included files.
- [ ] Perform one fresh read-only review of the final public diff and address blocking findings with atomic follow-up commits.

## Acceptance criteria

- [ ] Ordinary Unity CLI `open`, `run`, and `test` calls rely on the project and omit `--editor-version`.
- [ ] No Unity CLI route resolves or validates a direct Editor executable.
- [ ] Direct fallback is isolated, exact-version driven, and behaviorally preserved.
- [ ] Project selection does not eagerly require manual version parsing solely for Unity CLI launch.
- [ ] Version output uses explicit provenance and falls back safely when CLI metadata is unavailable.
- [ ] A dispatched CLI failure never triggers an automatic direct Editor relaunch.
- [ ] No current public tool exposes project upgrade, Editor installation, or version override behavior.
- [ ] Public guidance presents Unity CLI as primary and direct execution as exceptional fallback.
- [ ] UI-capable sessions warn once per Pi runtime when Unity CLI is unavailable or misconfigured, with installation as the preferred resolution.
- [ ] Warning text is privacy-safe; non-interactive and tool-time behavior remains actionable without startup UI.
- [ ] Tests and package validation pass.

## Subagent implementation contract

Use one writer in the `pi-unity/` repository followed by one fresh read-only reviewer. The routing, candidate-shape, module, tests, and public-contract changes are coupled; do not assign concurrent writers to them.

Writer handoff:

1. Verify and create the new feature branch exactly as required by the prerequisite section.
2. Read this plan, the merged prerequisite diff, and current Unity CLI command help before editing.
3. Implement Phases 1–4 in bounded atomic commits. Prefer one code-and-tests commit for route/module behavior, one focused capability-warning commit with tests, and one docs/changelog commit; use a separate preparatory refactor commit only if it is independently valid and tested.
4. Do not launch Unity, install an Editor, mutate a project version, merge, push, publish, or bump the package version.
5. Escalate if CLI documentation contradicts the confirmed semantics or if metadata decoupling threatens Pipeline exact-copy safety.
6. Report branch/base, commit hashes, changed files, validation evidence, and residual risks.

Reviewer handoff:

- Compare the final branch with merged `main`.
- Review for hidden direct-resolution calls on CLI routes, accidental version overrides, fallback after uncertain dispatch, candidate/provenance mistakes, Pipeline regressions, deterministic tests, guidance consistency, and atomic commit quality.
- Report only evidence-backed P0/P1/P2 findings with file references and a merge verdict. Do not edit files.

## Risks and stop conditions

### Unity CLI contract differs by supported version

Stop if the package's supported Unity CLI version does not default `open`, `run`, or `test` to the project-declared version. Record exact help/version evidence before deciding whether compatibility branching is warranted.

### Override removal blocks an authorized upgrade workflow

No current public upgrade workflow is in scope. Stop rather than preserving routine version injection under an ambiguous name. Design upgrades separately around `unity projects upgrade` and explicit user authorization.

### Metadata decoupling weakens Pipeline identity

Do not remove version reads used to compare an exact reachable Editor or enforce package compatibility until equivalent CLI/instance evidence is established. Keep a lazy manual read where necessary.

### Refactor becomes file movement without authority separation

The goal is dependency direction, not filename churn. Stop expanding the move if CLI routes still import or invoke fallback resolution after the proposed split.

### Capability warning becomes noisy or misleading

Use the pi-file-discovery once-per-runtime pattern, but distinguish a confirmed unavailable/invalid command from cancellation and uncertain probe failures. The warning should recommend installation without claiming direct fallback is broken or silently changing launcher policy.

### CLI failure silently relaunches Unity

A failure after CLI dispatch is uncertainty, not evidence that direct fallback is safe. Report the CLI failure and stop; never open or rerun the project through another backend automatically.
