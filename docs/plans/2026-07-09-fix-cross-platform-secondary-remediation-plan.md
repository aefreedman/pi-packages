---
title: "Cross-Platform Secondary Remediation Plan"
status: "done"
packages: []
tags:
  - "fix"
---
# Cross-Platform Secondary Remediation Plan

## Goal

Address the audit's medium-severity findings and the actionable lower-severity portability gaps without regressing Windows behavior or assuming that every macOS volume is case-insensitive.

## Implemented scope

### Portable shell guidance

Package: `pi-compound-game-dev`

- Replaced GNU-only file-todo `find -maxdepth`/`-printf` examples with safe top-level shell glob loops.
- Added a regression test rejecting GNU `find` and `date -d` examples.
- Confirmed the stale `date -d` example had already been removed by concurrent agent-definition work.

Note: concurrent release work committed this slice into `pi-compound-game-dev` 0.4.0 while this remediation was running. This remediation did not create that commit.

### Exact Unity project/process identity

Package: `pi-unity`

- Replaced command-line substring matching with exact `-projectPath` extraction.
- Supports separate and equals forms, quoted paths, and unquoted process-list paths containing spaces before the next Unity flag.
- Uses Windows path semantics on Windows and realpath identity on actual Darwin when both paths exist, while preserving case distinctions on case-sensitive APFS.
- Unity CLI status only trusts direct project fields rather than serialized nested JSON.
- POSIX process parsing accepts quoted Unity executable paths.
- Guarded OS-level process termination re-queries the PID and confirms current Unity/project identity immediately before signaling; changed/recycled PIDs are skipped.
- Added prefix-collision, unrelated-argument, quoting, casing, structured-status, and recycled-PID tests.

### Plastic path and process behavior

Package: `pi-plastic`

- Detects case behavior from an existing ancestor on the actual Darwin filesystem rather than unconditionally folding all macOS paths.
- Stops the case probe before crossing a mount-device boundary, conservatively preserving case when the target volume cannot be determined.
- Preserves existing Windows drive/UNC case-insensitive behavior.
- Fixed abort escalation to track `close`/`error` settlement rather than `ChildProcess.killed`.
- Installs process listeners before asynchronous stdin work and cleans timers/listeners on settlement.
- Added deterministic path-policy and process-lifecycle tests.
- Added `PI_PLASTIC_CM_EXECUTABLE` and `PI_PLASTIC_GIT_EXECUTABLE` overrides with ENOENT diagnostics.

### Bounded subprocess termination

Packages:

- `pi-plastic`
- `pi-subagents`
- `pi-qmk-led-notifier`
- `pi-unity-docs`
- `pi-wezterm-tab-notifier`
- `pi-wezterm-tools`

Implemented SIGTERM-to-SIGKILL escalation based on terminal settlement rather than the misleading `ChildProcess.killed` flag. Timeout-oriented runners return a bounded result after forced escalation while retaining a terminal `error` listener until the child actually emits `close`/`error`, preventing late unhandled EventEmitter errors. Tests use injected fake children/timers and do not require real external tools.

`pi-subagents` also reports the attempted fallback `pi` executable and PATH remediation when child startup fails.

### Executable discovery and diagnostics

- `pi-qmk-led-notifier`: reports missing configured Python with `PI_QMK_NOTIFY_PYTHON_EXE` guidance.
- `pi-plastic`: supports explicit Plastic/Git executable overrides.
- `pi-onepassword`: supports `PI_ONEPASSWORD_OP_EXECUTABLE`; missing-CLI diagnostics do not include the requested secret reference.
- `pi-markdown-utility`: supports code/glow executable overrides and standard macOS app/Homebrew candidates. Markdown paths are always literal argv values and never pass through `cmd.exe`; Windows VS Code discovery uses direct `Code.exe` candidates.
- `pi-wezterm-tab-notifier`: supports `PI_WEZTERM_EXECUTABLE` and retries the standard macOS app-bundle executable after bare-command ENOENT.
- `pi-wezterm-tools`: supports `PI_WEZTERM_EXECUTABLE` and the standard macOS app bundle from its shell-backed tools.

### Stock macOS shell compatibility

Package: `pi-wezterm-tools`

- Replaced Bash-4-only `${value,,}` expansion with a Bash-3.2-compatible `tr` conversion.
- Added static and behavioral regression coverage.
- Added `PI_WEZTERM_PANE_SHELL` so macOS users can choose `/bin/zsh` or another shell while retaining Bash as the compatibility default.
- CI explicitly selects stock `/bin/bash` for shell validation.

### Documentation normalization

Package: `pi-unity-docs`

- Separated Windows and macOS setup examples.
- Changed general macOS/Linux direct-CLI examples to `python3` and portable paths.
- Added macOS/Linux database-directory examples.
- Made the interactive manual source hint platform-specific.

### Credential environment hardening discovered during review

Package: `pi-onepassword`

- Generic Bash subprocess environments now remove exact and suffixed `OP_SERVICE_ACCOUNT_TOKEN` variables, `OP_CONNECT_TOKEN`, and exact/suffixed `OP_SESSION` variables.
- Non-secret metadata such as `OP_CONNECT_HOST` remains available.
- Tests use inert dynamically assigned placeholders, not live credentials.

### Permanent macOS CI

Added `macos-latest` GitHub Actions workflows to the 11 packages changed by blocker/secondary remediation:

- `pi-compound-game-dev`
- `pi-qmk-led-notifier`
- `pi-safety-rails`
- `pi-unity-docs`
- `pi-wezterm-tools`
- `pi-unity`
- `pi-plastic`
- `pi-subagents`
- `pi-wezterm-tab-notifier`
- `pi-markdown-utility`
- `pi-onepassword`

Each workflow runs package tests and `npm pack --dry-run`; Unity Docs provisions Python 3, and WezTerm Tools selects stock `/bin/bash`. `.npmignore` excludes `.github/` so workflow files are not shipped in npm tarballs.

## Deliberately unchanged low-risk path helpers

The audit listed several helpers that lowercase only on Windows. They were not blanket-changed to lowercase all Darwin paths:

- Existing registration/deduplication paths generally canonicalize through `realpath` first, which resolves case aliases on default macOS filesystems.
- Containment checks in `pi-compound-game-dev/extensions/read-reference.ts` and `artifact-search.ts` must remain case-sensitive when canonical resolution is unavailable; unconditional Darwin lowercasing could admit a case-distinct sibling on case-sensitive APFS.
- Unity lock/project roots already canonicalize existing paths, and project process matching now uses exact/canonical identity.

This preserves correctness across both default case-insensitive APFS and supported case-sensitive APFS volumes.

## Validation record

Windows-host validation passed for all 11 affected packages:

- `npm test`
- `npm pack --dry-run`
- package-specific real archive inspection where present
- Bash syntax and LF-byte checks for shell packages
- `git diff --check`

Focused coverage includes:

- exact Unity project path and recycled-PID rejection;
- Plastic Darwin case policy and mount-boundary behavior;
- SIGTERM/SIGKILL escalation and late terminal errors;
- executable override precedence and ENOENT diagnostics;
- Windows Markdown opener argv safety;
- 1Password Bash credential sanitization;
- stock Bash 3.2 source compatibility assertions.

Final read-only security and architecture reviews reported no remaining actionable findings.

## Prepared release versions

- `pi-compound-game-dev` 0.5.0 (prepared by concurrent shared-tree work)
- `pi-subagents` 0.5.0 (prepared by concurrent shared-tree work)
- `pi-unity-docs` 0.4.0
- `pi-unity` 0.6.0
- `pi-plastic` 0.2.2
- `pi-markdown-utility` 0.2.1
- `pi-qmk-led-notifier` 0.1.1
- `pi-safety-rails` 0.1.1
- `pi-wezterm-tools` 0.1.1
- `pi-wezterm-tab-notifier` 0.1.1
- `pi-onepassword` 0.1.1

These versions are committed but have not been published as part of this work.

## macOS operational validation

The full setup was used for normal work on macOS for one week without an observed portability or runtime failure. That sustained use is accepted as practical validation of the executable-discovery, process, and shell changes rather than retaining the original one-off manual checklist.

The only reported friction was agents struggling to invoke ripgrep. The exact failure mode still needs to be captured before deciding whether it belongs to `pi-compound-game-dev` repository search, Pi process environment/PATH discovery, or agent guidance.

## CI completion record

The two test-maintenance failures were repaired and clean-checkout CI passed on 2026-07-25:

- `pi-compound-game-dev` macOS validation: GitHub Actions run `30165675747`;
- `pi-unity` macOS validation: GitHub Actions run `30165675851`.

The corresponding Windows workflows also passed. Hardware QMK HID success remains out of scope.

## Repository coordination note

After the other shared-tree changes were committed, this remediation prepared and committed the release versions listed above. Concurrent work separately prepared `pi-compound-game-dev` and `pi-subagents` 0.5.0 while remediation was in progress; those repositories were already clean when the remaining release commits were created. Other unrelated parent files, including generated `.compound-game-dev/` state and the untracked `NUL` entry, were left untouched.
