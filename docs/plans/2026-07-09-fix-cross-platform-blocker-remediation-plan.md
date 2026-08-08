---
title: "Cross-Platform Blocker Remediation Plan"
status: "done"
packages: []
tags:
  - "fix"
---
# Cross-Platform Blocker Remediation Plan

## Goal

Remove the five confirmed Windows-to-macOS blockers without broadening the change into unrelated medium- and low-severity follow-ups. Preserve current Windows behavior, add focused regression coverage, and keep all work under `## Unreleased` changelog sections without version bumps.

Minimal platform setup documentation required to use the corrected defaults is an explicit scope exception.

## Plan review

The plan was reviewed by the Compound Game Dev security and architecture specialists before implementation.

Accepted review amendments:

- QMK overrides must cover both executable and argument-list precedence, including explicit empty arguments and removal of stale Windows `-3` arguments for custom interpreters.
- QMK and safety packages must receive real `npm test` scripts.
- Safety matching must use a pure helper with injectable platform semantics and case-insensitive regexes on Windows/Darwin while preserving displayed path casing.
- Unity docs must share one Python selector between runtime and tests.
- Compound and WezTerm packed-artifact checks must be automated, temporary, byte-level, and cleaned up.
- WezTerm requires behavioral argument-boundary coverage, not only source assertions.
- Enabling project-local WezTerm templates on macOS must not silently activate an existing trust-boundary weakness: project templates require an explicit opt-in, traversal-like names are rejected, and the resolved source is reported.
- A clean macOS smoke test remains the final verification gate; Windows simulation can validate implementation but cannot certify macOS runtime behavior.

## Scope and implementation

### 1. Make QMK Python selection platform-aware in shipped installs

Package: `pi-qmk-led-notifier`

- Add a dependency-free settings helper that resolves the Python executable and arguments with explicit precedence: environment overrides, then settings JSON, then platform defaults.
- Defaults remain `py -3` on Windows and `python3` with no launcher arguments on macOS/Linux.
- Remove `pythonExe` and `pythonArgs` from shipped `qmk-notifier.settings.json` so it no longer overrides platform defaults.
- Add `PI_QMK_NOTIFY_PYTHON_EXE` and JSON-array `PI_QMK_NOTIFY_PYTHON_ARGS` overrides.
- If a custom executable is supplied without an argument override, use `[]`; never retain the Windows launcher's `-3` implicitly.
- Permit explicit empty argument arrays in both settings and environment configuration.
- Replace the Python helper's Windows-only missing-module message with interpreter-neutral guidance.
- Update README/settings documentation with macOS `python3` and `hidapi` setup instructions.
- Add a dependency-free test covering Windows, Darwin, Linux, custom executables, explicit arguments, empty arguments, and shipped-settings behavior.
- Add a `package.json` test script and `CHANGELOG.md` `Unreleased` entry.

Validation:

- `npm test`, including a deliberate check that assertion failures propagate as non-zero through the selected runner design
- `npm pack --dry-run`

### 2. Make safety deny rules conservative on case-insensitive macOS paths

Package: `pi-safety-rails`

- Create pure `extensions/shared/path-matching.ts` helpers; dependency direction remains `extensions/path-permissions.ts → shared/path-permissions.ts → shared/path-matching.ts`.
- Preserve and re-export the existing public helper names/signatures from `shared/path-permissions.ts`, with optional platform parameters defaulting to `process.platform` only at matching/normalization boundaries.
- Preserve original path casing for denial messages.
- Compile deny-pattern regexes case-insensitively on Windows and Darwin. This deliberately fails closed on case-sensitive APFS; Linux remains case-sensitive.
- Test matched/unmatched case variants, `/**` base and descendants, sibling-prefix rejection, relative normalization, and equivalent matching for both `external_directory` and `edit` rule lists.
- Add macOS examples and explain conservative Darwin behavior in README/example configuration.
- Add a dependency-free test file, `package.json` test script, and `CHANGELOG.md` `Unreleased` entry.

Validation:

- `npm test`, including a deliberate check that assertion failures propagate as non-zero through the selected runner design
- `npm pack --dry-run`

### 3. Use `python3` for Unity docs on non-Windows platforms

Package: `pi-unity-docs`

- Add one importable dependency-free `.mjs` selector used by both `index.ts` and the Node test launcher.
- Select `python3` on non-Windows and `python` on Windows; `PI_UNITY_DOCS_PYTHON` remains the highest-priority override.
- Replace the platform-specific npm test string with a Node launcher using argument-array `spawnSync`.
- Preserve both existing Python checks: bytecode compilation and `tests/package-docsets.test.py`.
- Propagate spawn errors, signals, and non-zero statuses.
- Test unset/empty overrides, explicit paths containing spaces, Windows, Darwin, and Linux selection.
- Label current Windows setup commands and add a separate concise macOS block using `python3`, Unity's app-bundle documentation path, and a `$HOME` database path. Broad README normalization and the interactive fallback prompt remain out of scope.
- Record the fix in the existing `Unreleased` changelog section.

Validation:

- `npm test`
- `npm pack --dry-run`

### 4. Guarantee LF line endings for the packaged worktree script

Package: `pi-compound-game-dev`

- Add `.gitattributes` with `*.sh text eol=lf`.
- Normalize `skills/git-worktree/scripts/worktree-manager.sh` to LF without changing script content.
- Extend package validation to assert source bytes contain no carriage returns.
- In a temporary directory, run real `npm pack --pack-destination`, inspect the relevant tar member, assert byte-level absence of `\r`, and clean up in `finally`.
- Run `git check-attr eol -- skills/git-worktree/scripts/worktree-manager.sh` in repository validation and require `eol: lf`.
- Add a top-level `## Unreleased` changelog entry; do not bump version.

Validation:

- `npm test`
- `bash -n skills/git-worktree/scripts/worktree-manager.sh`
- automated real-package byte inspection included in `npm test`

### 5. Stop relying on executable package mode in WezTerm template loading

Package: `pi-wezterm-tools`

- Change `wezterm-load-template.sh` to invoke `launch-wezterm.sh` through `bash` explicitly.
- Replace the concatenated launch-argument string with a Bash array so domain and policy values retain argument boundaries.
- Reject template names containing separators, `..`, or unsupported characters.
- If a project-local template shadows another source, fail closed unless the tool call explicitly opts in with `allowProjectTemplate: true`; report the resolved template source/path before execution.
- Add the opt-in to the TypeScript tool schema and argument forwarding. This supplies a headless/agent-native explicit approval boundary rather than requiring an interactive UI.
- Add `.gitattributes` with `*.sh text eol=lf`.
- Add a behavioral test using a temporary script fixture, a deliberately non-executable `launch-wezterm.sh` stub, captured stdin/arguments, values containing spaces, project/global shadowing, explicit project opt-in, and traversal rejection.
- Extend package testing to run `bash -n` on all shell scripts and inspect a real temporary package tarball for LF-only shell members. Clean all temporary artifacts in `finally`.
- Retain existing rendering tests and add a `CHANGELOG.md` `Unreleased` entry.

Validation:

- `npm test`
- behavioral nested-script invocation and argument-boundary assertions
- automated real-package byte inspection included in `npm test`

## Cross-package validation

After all five slices:

1. Run each affected package's `npm test`.
2. Run `npm pack --dry-run` for each affected package.
3. Inspect each child repository's diff and confirm no version changed.
4. Confirm unrelated work in `pi-agents` and `pi-subagents` remains untouched.
5. Re-scan for the original blocker signatures:
   - shipped QMK `"pythonExe": "py"`;
   - Darwin-excluded case folding in safety path rules;
   - Unity docs unconditional `|| "python"`;
   - CRLF bytes in the worktree shell script;
   - direct `"$SCRIPT_DIR/launch-wezterm.sh"` execution.

## Execution record

Implemented all five blocker slices without package version bumps or commits.

Post-implementation review found and resolved the following additional issues:

- repository-only `git check-attr` assertions now skip cleanly when tests run from extracted npm packages;
- QMK tests explicitly verify that the selected test runner propagates assertion failures;
- WezTerm template names are centrally validated for loading and management, resolved files must remain directly under the allowed canonical root, and symbolic-link templates are rejected;
- every WezTerm variable used in a command field now requires explicit `allowCommandVariables`, including partial, quoted, command-substitution, and heredoc contexts;
- safety path permissions now evaluate both lexical and canonical destinations, resolving the nearest existing ancestor for new files so symlinks and Windows junctions cannot redirect into denied locations.

Final Windows validation:

- all five affected `npm test` suites pass;
- all five `npm pack --dry-run` checks pass;
- real extracted-package `npm test` passes for `pi-compound-game-dev` and `pi-wezterm-tools`;
- shell syntax and LF package-byte checks pass;
- final security re-review reported no remaining actionable findings;
- no package versions changed.

Unrelated concurrent work was detected in `pi-compound-game-dev`, `pi-agents`, `pi-subagents`, and other parent-level planning/review files during execution. Those changes were not reverted or intentionally modified by this remediation; validation used the current shared working trees.

## macOS operational validation

The package setup was used in normal work on macOS for one week without a blocker or portability failure. The only reported friction was agents struggling to invoke ripgrep; that requires a separate executable-discovery investigation because the exact symptom was not captured here.

This sustained use is accepted as practical runtime validation in place of the original fresh-checkout checklist. Hardware QMK HID validation remains out of scope.

## CI completion record

The two test-maintenance failures were repaired and clean-checkout CI passed on 2026-07-25:

- `pi-compound-game-dev` macOS validation: GitHub Actions run `30165675747`;
- `pi-unity` macOS validation: GitHub Actions run `30165675851`.

The corresponding Windows workflows also passed.

## Out of scope

These items were out of scope for the blocker slice and are now addressed in `docs/plans/2026-07-09-fix-cross-platform-secondary-remediation-plan.md`.

- GNU-only `find`/`date` documentation commands;
- Unity process-path substring matching;
- Plastic case handling;
- subprocess termination/escalation across packages;
- general GUI-launch `PATH` diagnostics;
- broad Unity docs README normalization and interactive fallback text;
- permanent macOS CI and hardware integration testing.
