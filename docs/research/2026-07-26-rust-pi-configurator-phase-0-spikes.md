---
title: Rust Pi Configurator Phase 0 Spike Evidence
type: research
date: 2026-07-26
status: complete-with-blockers
related_plan: docs/plans/2026-07-26-feature-rust-pi-configurator-plan.md
implementation_repo: pi-configurator
---
# Rust Pi Configurator Phase 0 Spike Evidence

## Scope and decision summary

This record covers the implementation-gating Phase 0 investigations that can be completed safely on the current Windows workspace. Tests used temporary directories and isolated settings roots. No consumer settings, global settings, package manifests, repositories, or published artifacts were changed.

| Spike | Result | Implementation decision |
| --- | --- | --- |
| Pi package identity, precedence, and filters | Proven against installed Pi 0.82.1 source maps and isolated runtime probes | Implement Pi's normal project replacement and `autoload: false` delta semantics; do not treat empty delta arrays as disabling inherited resources. |
| Local packed closure | Fresh owned-snapshot build/pack/install was proven for ten Game Dev packages with a then-current 86-reference fixture | Historical staging evidence only; the fixture was retired and is not a current pack requirement. |
| Rust/crate API review | Exact pinned APIs inspected | Keep current pins; mutation remains blocked until a safe Windows replace abstraction and executable durability matrix exist. |
| Windows file/process/path behavior | Partial executable evidence | `sync_all`/`Flush(true)`, advisory locks, process CWD, sharing violations, and static junction rejection are usable; ACL-preserving replacement and power-loss/parent-directory durability remain unresolved. |
| Catalog/resource inventory | All 23 identities present, material tool/command omissions found | Catalog is not authoritative yet; fix inventory and prerequisite findings before activation. |
| Activation representation | Static design remains sound | `local-live` may render a repository root only with complete source evidence; packed/npm/Git must render finalized generation roots. Runtime mixed-source and offline hydration proof remains open. |

## Pi semantics conformance

### Evidence source and harness

The installed package is `@earendil-works/pi-coding-agent` 0.82.1. Authored TypeScript is embedded in `dist/core/package-manager.js.map`; corresponding behavior is present in `dist/core/package-manager.js`.

Relevant implementation evidence:

- Project entries are collected before global entries: installed `dist/core/package-manager.js:693-708`.
- npm identity ignores version, Git identity ignores ref and normalizes host/path, and local identity resolves from the owning settings scope: `dist/core/package-manager.js:1366-1381`.
- Normal project entries replace global identity matches; project object entries with `autoload: false` retain a project delta plus the global base: `dist/core/package-manager.js:1383-1404`.
- Delta resolution uses the global package contents/install while retaining project delta metadata: `dist/core/package-manager.js:977-988,1034-1041`.
- Normal empty filter arrays enumerate package-visible resources as disabled: `dist/core/package-manager.js:1795-1809`.
- Under `autoload: false`, omitted or empty patterns are no-ops: `dist/core/package-manager.js:1740-1753,1811-1823`.
- Delta patterns are ordered and last-match wins: plain/glob or `+exact` enables; `!glob` or `-exact` disables: `dist/core/package-manager.js:585-599`.
- Disabled resources remain inspectable as metadata but are not loaded: `dist/core/resource-loader.js:232-255,269-316`.

An isolated, offline harness used `SettingsManager.create()` and exported `DefaultPackageManager` with temporary global/project/package roots. It did not invoke an AI provider or write the real user settings.

### Proven cases

1. Global package plus project `autoload:false` with `extensions:["-extensions/a.ts"]` disables only `a.ts`; other inherited resources remain active.
2. Global package plus project `autoload:false` with every resource array `[]` leaves all inherited resources active. Empty arrays are an empty delta.
3. Global package plus a normal project object with every resource array `[]` suppresses the global entry and represents every project resource as disabled.
4. A project delta can force-enable a resource over a globally filtered-disabled base with `+exact`.
5. Global `npm:@scope/demo@1` plus project delta `npm:@scope/demo@2` uses the global installed package contents; project delta source remains metadata.
6. npm versions collapse to one identity. Git HTTPS/SSH spellings and differing refs collapse to one normalized repository identity. The same absolute local path collapses; the same relative spelling in global and project scopes does not.

### Required implementation fixtures

Add golden coverage for both all-empty object shapes, ordered delta patterns, force-inclusion over a disabled global base, differing npm versions under a delta, manifest-excluded resources that cannot be resurrected, and local relative-path identity by scope.

## Local-packed staging

The spike inspected `pi-game-dev/tests/packed-install.test.mjs` and ran a temporary-directory-only equivalent over its ten-package neutral set. Each package used:

```text
npm pack --json --ignore-scripts --pack-destination <temporary-directory>
```

The resulting tarballs were installed together into a neutral temporary consumer with:

```text
npm install --offline --ignore-scripts --omit=optional <ten-local-tarballs>
```

Observed result:

- 10 tarballs and 10 installed first-party packages.
- No installed package was a symlink.
- No installed manifest retained a `file:../` dependency.
- At the time, all 86 packed compatibility references matched the fixture SHA-256, byte count, and line count; the generated map contained 86 entries. That fixture and its supporting legacy scaffolding were later retired and must not be recreated or rerun.
- Before/after Git status and HEAD were unchanged for all ten source repositories. `pi-game-dev` remained at `919df9e2de257ef13794b80a9059d19c6a804412`.

A second spike exported each repository's exact `HEAD` tree with `git archive` into an owned temporary workspace, ran offline `npm ci --ignore-scripts` and the catalog-equivalent build command for the five build-bearing packages, packed all ten snapshots, and installed all tarballs together into a neutral consumer. It observed `fresh_staging_tarballs=10`, `installed=10`, `symlinks=0`, and `source_repos_dirty=0`. This proves a fresh clean-HEAD staging build without sibling `node_modules` or source-tree mutation. Dirty tracked/untracked snapshot policy, complete production hashing, and hostile archive validation remain implementation work rather than unresolved staging feasibility.

## Rust and platform API review

Exact reviewed versions are recorded in `pi-configurator/Cargo.toml` and `pi-configurator/docs/phase-0-decisions.md`.

Key findings:

- `windows-sys` exposes `CreateFileW`, `FlushFileBuffers`, `MoveFileExW`, and `ReplaceFileW`, but direct calls require `unsafe`; this conflicts with the crate-wide `unsafe_code = "forbid"` policy unless a narrowly audited adapter or safe dependency is approved.
- `tokio::fs::rename` delegates to `std::fs::rename`; it does not supply an ACL-preservation or guarded compare-and-replace contract.
- Serialization does not flush. Required order is write exact bytes to a same-directory create-new temporary, flush user buffers, `sync_all`, close, revalidate guards, replace/create, and observe/hash the destination.
- `fs2` locks are advisory whole-file locks. Keep one persistent handle for the operation lifetime and never replace/delete the lock path. Use bounded `try_lock_exclusive` retry.
- `sysinfo 0.36.1` process CWD is optional and failure reasons collapse to `None`. Final checks must use `ProcessRefreshKind::with_cwd(UpdateKind::Always)`; missing or uncanonicalizable evidence is uncertainty.
- Ratatui 0.30.2 recommends one terminal lifecycle owner using `ratatui::run` or carefully paired initialization/restoration. Raw mode changes Ctrl+C behavior; handle it as a Crossterm event. Await worker failures so a panic hook cannot restore the terminal while detached UI work continues.

## Executed Windows behavior

All cases used disposable `%TEMP%` roots.

### File flush, replacement, sharing, and ACL

- `.NET FileStream.Flush(true)` succeeded for a same-directory temporary file.
- Replacement changed observed content from `old` to `new`.
- Holding the destination with `FileShare.Read` caused replacement to fail, confirming sharing violations must remain a recoverable blocked state.
- With inherited ACLs, source and destination ACL text appeared equal after replacement.
- After converting the destination ACL to explicit ACEs with `icacls /inheritance:d`, Python `os.replace` changed it back to inherited ACEs. Therefore generic rename/replace does not preserve a protected/explicit target ACL. V1 must not claim ACL preservation through `std::fs::rename` or `os.replace`.
- A disposable C# P/Invoke harness then exercised the actual Win32 candidates. `ReplaceFileW` succeeded, changed `old` to `new`, created a backup containing `old`, and preserved the explicit destination ACL text. `MoveFileExW(MOVEFILE_WRITE_THROUGH)` created an absent destination with `fresh` content. This proves the normal API cases on the current filesystem, but production Rust still needs an approved safe boundary and adversarial sharing/ACL tests.
- Opening the temporary directory with `CreateFileW(FILE_FLAG_BACKUP_SEMANTICS)` and calling `FlushFileBuffers` failed with Win32 error 5 (`ACCESS_DENIED`). Windows parent-directory flushing is therefore unavailable through that attempted contract and must not be claimed.

### Locks and process evidence

A temporary Rust harness using the exact `fs2 0.4.3` and `sysinfo 0.36.1` dependencies observed:

```text
held_child_lock=false
released_child_lock=true
cwd_match=true cwd_present=true exe_present=true
```

This proves cross-process advisory exclusion and release on handle close for the normal case, plus successful CWD/executable evidence for an ordinary same-user `cmd.exe`. Elevated/protected processes, PID reuse, and inaccessible CWD remain uncertainty cases.

### Junction containment

A temporary project whose `.pi` was a junction to an external directory was rejected by the current binary with exit 2 and:

```text
the physical .pi directory escapes the project root or is not a directory
```

Static junction containment is proven for this case. Reparse-point swaps, Unicode/case-sensitive-directory aliases, UNC paths, and handle/file-ID containment remain open.

## Catalog audit findings

All 23 catalog package identities match sibling manifests and every currently cataloged `sourcePath` exists. The static inventory is not complete enough to authorize activation:

- `pi-codecks` catalogs only `codecks_tool_search`, but `pi-codecks/index.ts:110-162,1162-1209` registers 40 default tools plus two optional debug tools.
- `pi-plastic` catalogs only `plastic_tool_search`, but `pi-plastic/index.ts:56-86,665-703` registers 29 tools.
- `pi-project-artifacts` catalogs nonexistent `project_todo_allocate_id`, omits `project_todo_allocate` and `project_todo_validate`, and records an authored source path instead of its declared `dist/pi/index.js` runtime path.
- Missing commands include `markdown-settings`, `open-last-md`, and `open-md` from `pi-markdown-utility`; `unity-docs-configure` from `pi-unity-docs`; and `workflow-preflight` from `pi-workflow`.
- `pi-unity` packages a compatibility prompt file but does not register it as a duplicate prompt; the initial catalog entry was removed before the baseline commit.
- `pi-markdown-utility` omits optional opener prerequisites (`code`/`glow` and terminal launcher).
- `pi-unity-docs` omits its Python runtime prerequisite.
- `pi-qmk-led-notifier` incorrectly requires `python3` on Windows instead of its actual `py -3` default and omits the `hid`/`hidapi` module requirement.
- `pi-codex-connectors` needs an independently checkable Codex executable prerequisite rather than only a broad assertion.
- `pi-onepassword` overstates `op` as a blocking prerequisite even though its active guard can operate without invoking `op`.

Catalog `sourcePath` must consistently mean the Pi-loaded runtime path or explicitly carry separate authored/runtime paths. Conditional resources need a typed conditional inventory policy rather than contradicting `dynamicCompatibilityResources: forbidden`.

## Remaining blocking spikes

The following evidence cannot be claimed complete yet:

1. An acceptable safe Rust boundary for the now-observed `ReplaceFileW`/`MoveFileExW` primitives, plus adversarial sharing and ACL variants.
2. Parent-directory/power-loss durability and crash injection at each journal transition.
3. ACL matrix for protected DACLs, owner, ADS, compression/EFS, and denied merges.
4. Protected/elevated process evidence, PID reuse, and inaccessible CWD.
5. Junction/reparse swap races, file-ID containment, case-sensitive directories, Unicode aliases, UNC and extended paths.
6. Mixed-source runtime activation, dependency-only placement, and offline rehydration from a complete lock.
7. Authoritative catalog corrections and contract tests for all registered/conditional resources.

Mutation implementation remains correctly blocked until these platform and source-preparation gates are resolved.
